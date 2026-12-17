#!/usr/bin/env node
// start-playwright-container.mjs — starts Playwright as a Kazan Testcontainer
// Kazan requires ci.job.id and ci.project.id labels on every testcontainer.
// Writes PLAYWRIGHT_WS_ENDPOINT=ws://host:port to PLAYWRIGHT_TC_ENV_FILE.

import { chromium } from 'playwright';
import { GenericContainer } from 'testcontainers';
import {
  closeSync,
  constants as fsConstants,
  fchmodSync,
  fsyncSync,
  mkdirSync,
  openSync,
  renameSync,
  unlinkSync,
  writeFileSync,
  writeSync,
} from 'fs';
import { basename, dirname, join, resolve } from 'path';

const image     = process.env.PLAYWRIGHT_IMAGE       || 'mcr.microsoft.com/playwright:v1.61.1-noble';
const version   = process.env.PLAYWRIGHT_VERSION     || '1.61.1';
const port      = parseInt(process.env.PLAYWRIGHT_SERVER_PORT || '3000', 10);
const envFile   = process.env.PLAYWRIGHT_TC_ENV_FILE || '/tmp/playwright-tc.env';
const idFile    = process.env.PLAYWRIGHT_TC_ID_FILE || '/tmp/playwright-tc.id';
const startupTimeoutMs = parseInt(process.env.PLAYWRIGHT_STARTUP_TIMEOUT_MS || '300000', 10);
const startupAttempts = parseInt(process.env.PLAYWRIGHT_STARTUP_ATTEMPTS || '2', 10);
const jobId     = process.env.CI_JOB_ID              || '0';
const projectId = process.env.CI_PROJECT_ID          || '0';
const diagnosticsFile = resolve(process.cwd(), 'test-results/playwright-container-diagnostics.json');
const probeTimeoutMs = 30_000;
const diagnosticLogTailLimit = 4_000;
const logCollectionTimeoutMs = 500;
const containerIdPattern = /^[a-f0-9]{12,64}$/i;

function fail(msg) {
  process.stderr.write(`[playwright-tc] ERROR: ${msg}\n`);
  process.exit(1);
}

function validateAbsoluteFilePath(filePath, variableName) {
  if (!resolve(filePath).startsWith('/') || filePath.includes('..')) {
    fail(`${variableName} must be an absolute path without traversal`);
  }
}

function removeStaleIdFile() {
  try {
    unlinkSync(idFile);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      fail('Unable to remove stale Playwright container ID file');
    }
  }
}

function writeContainerId(containerId) {
  if (!containerIdPattern.test(containerId)) {
    throw new Error('Container runtime returned an invalid container ID');
  }

  const temporaryIdFile = join(
    dirname(idFile),
    `.${basename(idFile)}.${process.pid}.${crypto.randomUUID()}.tmp`,
  );
  let fd;

  try {
    fd = openSync(
      temporaryIdFile,
      fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_NOFOLLOW,
      0o600,
    );
    fchmodSync(fd, 0o600);
    writeSync(fd, `${containerId}\n`);
    fsyncSync(fd);
  } finally {
    if (fd !== undefined) {
      closeSync(fd);
    }
  }

  try {
    renameSync(temporaryIdFile, idFile);
  } catch (err) {
    try {
      unlinkSync(temporaryIdFile);
    } catch {
      // Keep the original atomic write failure.
    }
    throw err;
  }
}

function redact(value) {
  return String(value)
    .replace(/\b(?:https?|wss?):\/\/[^\s"'`<>]+/gi, '[redacted-url]')
    .replace(
      /\b(authorization|proxy-authorization|cookie|set-cookie|x-api-key)\b\s*(?::|=|["']\s*:)\s*[^,\r\n]+/gi,
      '$1: [redacted]',
    )
    .replace(/\b(bearer|basic)\s+[A-Za-z0-9._~+/=-]+/gi, '$1 [redacted]')
    .replace(
      /\b(token|secret|password|api[-_]?key)\b\s*(?::|=|["']\s*:)\s*['"]?[^,\s'"]+/gi,
      '$1=[redacted]',
    );
}

async function safeLogTail(container) {
  if (!container) {
    return undefined;
  }

  let logStream;
  let logTail = '';

  try {
    logStream = await container.logs();
    const appendLogChunk = (chunk) => {
      logTail = `${logTail}${redact(String(chunk))}`.slice(-diagnosticLogTailLimit);
    };

    await new Promise((resolveLogCollection) => {
      let timeout;
      const complete = () => {
        clearTimeout(timeout);
        logStream.off('data', appendLogChunk);
        logStream.off('err', appendLogChunk);
        logStream.off('end', complete);
        logStream.off('error', complete);
        resolveLogCollection();
      };

      logStream.on('data', appendLogChunk);
      // Testcontainers exposes stderr through the nonstandard `err` event.
      logStream.on('err', appendLogChunk);
      logStream.once('end', complete);
      logStream.once('error', complete);
      timeout = setTimeout(complete, logCollectionTimeoutMs);
    });
  } catch {
    return undefined;
  } finally {
    logStream?.destroy();
  }

  return logTail.trim() || undefined;
}

async function writeDiagnostics({ attempt, phase, elapsedMs, error, container }) {
  const diagnostics = {
    attempt,
    phase,
    image,
    version,
    port,
    elapsedMs: Math.round(elapsedMs),
    error: redact(error).slice(0, 2_000),
  };
  const logTail = await safeLogTail(container);
  if (logTail) {
    diagnostics.logTail = logTail;
  }

  try {
    mkdirSync(dirname(diagnosticsFile), { recursive: true });
    writeFileSync(diagnosticsFile, `${JSON.stringify(diagnostics)}\n`, { mode: 0o600 });
  } catch {
    // Preserve the original startup/probe failure when diagnostics cannot be persisted.
  }
}

async function cleanupFailedContainer(container) {
  if (!container) {
    return;
  }

  try {
    await container.stop({ remove: true, removeVolumes: true });
  } catch {
    // The container may already have stopped; recovery can still create a replacement.
  }
}

async function probePlaywright(wsEndpoint) {
  const browser = await chromium.connect(wsEndpoint, { timeout: probeTimeoutMs });
  try {
    const context = await browser.newContext();
    await context.close();
  } finally {
    await browser.close();
  }
}

if (!/^[a-zA-Z0-9][a-zA-Z0-9._\-/:@]*$/.test(image)) {
  fail(`PLAYWRIGHT_IMAGE "${image}" contains invalid characters`);
}
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  fail(`PLAYWRIGHT_VERSION "${version}" must be x.y.z semver`);
}
if (isNaN(port) || port < 1024 || port > 65535) {
  fail(`PLAYWRIGHT_SERVER_PORT must be 1024-65535`);
}
if (isNaN(startupTimeoutMs) || startupTimeoutMs < 30_000) {
  fail('PLAYWRIGHT_STARTUP_TIMEOUT_MS must be >= 30000');
}
if (startupAttempts !== 2) {
  fail('PLAYWRIGHT_STARTUP_ATTEMPTS must be 2');
}
validateAbsoluteFilePath(envFile, 'PLAYWRIGHT_TC_ENV_FILE');
validateAbsoluteFilePath(idFile, 'PLAYWRIGHT_TC_ID_FILE');
removeStaleIdFile();

process.stderr.write(`[playwright-tc] Starting ${image} (playwright@${version} on port ${port})\n`);

try {
  for (let attempt = 1; attempt <= startupAttempts; attempt++) {
    let container;
    let phase = 'start';
    const attemptStartedAt = performance.now();
    try {
      container = await new GenericContainer(image)
        .withLabels({
          'ci.job.id':     jobId,
          'ci.project.id': projectId,
          'com.joyrex2001.kubedock.request-memory': '2Gi',
          'com.joyrex2001.kubedock.request-cpu':    '1000m',
        })
        .withExposedPorts(port)
        .withCommand(['npx', '-y', `playwright@${version}`, 'run-server', '--port', String(port), '--host', '0.0.0.0'])
        .withStartupTimeout(startupTimeoutMs)
        .start();

      const wsEndpoint = `ws://${container.getHost()}:${container.getMappedPort(port)}`;
      phase = 'probe';
      await probePlaywright(wsEndpoint);
      writeContainerId(container.getId());

      const fd = openSync(
        envFile,
        fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_NOFOLLOW,
        0o600
      );
      try {
        writeSync(fd, `PLAYWRIGHT_WS_ENDPOINT=${wsEndpoint}\n`);
      } finally {
        closeSync(fd);
      }
      process.stderr.write('[playwright-tc] Ready\n');
      break;
    } catch (err) {
      const message = redact(err?.message || String(err));
      await writeDiagnostics({
        attempt,
        phase,
        elapsedMs: performance.now() - attemptStartedAt,
        error: message,
        container,
      });
      await cleanupFailedContainer(container);
      if (attempt >= startupAttempts) {
        throw err;
      }
      process.stderr.write(`[playwright-tc] WARN: attempt ${attempt}/${startupAttempts} ${phase} failed; recreating container\n`);
      // Backoff helps when kubedock is congested.
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
} catch (err) {
  process.stderr.write(`[playwright-tc] ERROR: ${redact(err?.message || String(err))}\n`);
  process.exit(1);
}
