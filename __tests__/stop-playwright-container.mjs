#!/usr/bin/env node
// stop-playwright-container.mjs — removes the Playwright Testcontainer for this CI job only.

import { closeSync, constants as fsConstants, fstatSync, openSync, readSync, unlinkSync } from 'fs';
import { resolve } from 'path';
import { getContainerRuntimeClient } from 'testcontainers';

const idFile = process.env.PLAYWRIGHT_TC_ID_FILE || '/tmp/playwright-tc.id';
const jobId = process.env.CI_JOB_ID || '';
const projectId = process.env.CI_PROJECT_ID || '';
const maxContainerIdLength = 64;
const containerIdPattern = /^[a-f0-9]{12,64}$/i;
const ciIdPattern = /^[1-9]\d*$/;

function warn(message) {
  process.stderr.write(`[playwright-tc] WARN: ${message}\n`);
}

function isNotFound(error) {
  return error?.statusCode === 404 || error?.statusCode === 304;
}

function validateInputs() {
  if (!resolve(idFile).startsWith('/') || idFile.includes('..')) {
    return false;
  }

  return ciIdPattern.test(jobId) && ciIdPattern.test(projectId);
}

function readContainerId() {
  let fd;
  try {
    fd = openSync(idFile, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
    const fileStats = fstatSync(fd);
    if (!fileStats.isFile() || fileStats.size < 1 || fileStats.size > maxContainerIdLength + 1) {
      return undefined;
    }

    const buffer = Buffer.alloc(maxContainerIdLength + 1);
    const bytesRead = readSync(fd, buffer, 0, buffer.length, 0);
    const containerId = buffer.toString('utf8', 0, bytesRead).trim();
    return containerIdPattern.test(containerId) ? containerId : undefined;
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      warn('Unable to read Playwright container ID file');
    }
    return undefined;
  } finally {
    if (fd !== undefined) {
      closeSync(fd);
    }
  }
}

function removeIdFile() {
  try {
    unlinkSync(idFile);
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      warn('Unable to remove Playwright container ID file');
    }
  }
}

async function stopContainer(containerId) {
  const runtimeClient = await getContainerRuntimeClient();
  const container = runtimeClient.container.getById(containerId);
  let inspection;

  try {
    inspection = await runtimeClient.container.inspect(container);
  } catch (error) {
    if (!isNotFound(error)) {
      throw error;
    }
    return;
  }

  const labels = inspection.Config?.Labels || {};
  if (labels['ci.job.id'] !== jobId || labels['ci.project.id'] !== projectId) {
    warn('Playwright container ownership labels do not match this CI job');
    return;
  }

  try {
    await runtimeClient.container.stop(container, { timeout: 10_000 });
  } catch (error) {
    if (isNotFound(error)) {
      return;
    }
    throw error;
  }

  try {
    await runtimeClient.container.remove(container, { removeVolumes: true });
  } catch (error) {
    if (!isNotFound(error)) {
      throw error;
    }
  }
}

async function main() {
  if (!validateInputs()) {
    warn('Skipping Playwright container cleanup because CI inputs are invalid');
    return;
  }

  const containerId = readContainerId();
  if (!containerId) {
    return;
  }

  try {
    await stopContainer(containerId);
  } catch {
    warn('Playwright container cleanup did not complete');
  } finally {
    removeIdFile();
  }
}

await main();
