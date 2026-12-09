# Aurora React

Component library for the Aurora Design System, built with React, TypeScript,
and Storybook.

## Table of Contents

- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Import CSS files](#import-css-files)
  - [Import components](#import-components)
  - [Theming (light and dark)](#theming-light-and-dark)
  - [SSR configuration](#ssr-configuration-react-router-v7--vite)
- [Contributing](#contributing)
  - [Local Development](#local-development)
  - [Testing](#testing)
  - [Icons](#icons)
  - [AI Integration](#ai-integration)
  - [Technology Stack](#technology-stack)
  - [Build & Release](#build--release)
  - [Infrastructure](#infrastructure)
- [Documentation](#documentation)

---

## Getting Started

`@worldline/aurora-react` has been tested with **React Router v7** and **Next.js
16** (App Router).

### Prerequisites

- Node.js >= 26
- React >= 19

### Installation

The package is available on a private npm registry (soon to be publicly released
on npmjs.com). Install it using npm:

```bash
npm install -S @worldline/aurora-react
```

You also need to install the required peer dependencies if they are not already
present in your project:

```bash
npm install -S classnames react-aria-components
```

### Import CSS files

To properly display Aurora components, import the CSS files in your
application's main entry file — for example, the root layout (`app/layout.tsx`
in Next.js, `app/root.tsx` in React Router):

```ts
import '@worldline/aurora-react/fonts.css'
import '@worldline/aurora-react/styles.css'
```

`styles.css` already embeds the design tokens: `@worldline/aurora-design-tokens`
is inlined at Aurora build time, so **do not** import
`@worldline/aurora-design-tokens/style.css` as well — you would ship a duplicate
copy of every `--au-*` custom property.

This means the token version is frozen at Aurora's build time, while the
JavaScript side (`@worldline/aurora-design-tokens/variables`) resolves against
whatever your app has installed. Aurora pins the dependency to an exact version
so the two cannot drift; keep that pin exact if you ever change it.

### Import components

Components are available as named exports from the
`@worldline/aurora-react/components` entry point:

```ts
import { Button, Card } from '@worldline/aurora-react/components'
```

### Theming (light and dark)

Aurora ships a **light** and a **dark** theme. A theme is applied by putting its
class name, `light` or `dark`, on an ancestor element of your Aurora components.
The class is usually set on `<html>`, so it also covers portaled content such as
modals, popovers, tooltips and toasts, which render outside your app's root
element.

```html
<html class="dark">
  ...
</html>
```

**A theme class is required.** The semantic tokens (`--au-surface-*`,
`--au-content-*`, `--au-border-*`, and so on) are only defined under `.light`
and `.dark`. There is no default on `:root` and no `prefers-color-scheme`
fallback. Without one of the two classes, those variables are undefined and
components render without their colors.

Aurora does not choose a theme or store the user's preference. Your application
owns that. For example, to follow the operating system setting:

```ts
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)')

const applyTheme = (isDark: boolean): void => {
  document.documentElement.classList.toggle('dark', isDark)
  document.documentElement.classList.toggle('light', !isDark)
}

applyTheme(prefersDark.matches)
prefersDark.addEventListener('change', (event) => applyTheme(event.matches))
```

Notes:

- Use **only one** of the two classes at a time, and swap them to switch themes.
  No other change is needed because components read everything from CSS custom
  properties.
- Outside Aurora components, use the same tokens so your own UI follows the
  active theme, for example
  `background-color: var(--au-surface-page); color: var(--au-content-primary);`.
- With SSR, the server cannot know the user's preference. Set the class from a
  cookie on the server, or from a small inline script in `<head>` that runs
  before first paint. Otherwise users may see a flash of the wrong theme.
- Non-themed tokens (spacing, radius, typography, motion) are defined on `:root`
  and are the same in both themes. Layout and typography tokens also adapt to
  the viewport width through media queries; this needs no setup.

### SSR configuration (React Router v7 / Vite)

When rendering Aurora components on the server side (SSR), add the following
configuration to your `vite.config.ts`. Without it, Vite will attempt to process
the CSS files imported by the library's TSX files, which causes build errors:

```ts
export default defineConfig({
  ssr: {
    noExternal: ['@worldline/aurora-react'],
  },
  // ... rest of the config
})
```

---

## Contributing

### Local Development

```bash
# Install dependencies
npm install

# Start the Vite dev server
npm run dev         # http://localhost:5173

# Start Storybook
npm run storybook   # http://localhost:6006
```

Storybook applies the theme through the **Theme** toolbar menu (dark by
default), which sets the `light` or `dark` class on `<html>`. Check your changes
in both themes. Style components with the semantic design tokens (`--au-*`)
rather than hardcoded colors, so they follow the active theme. See
[Theming](#theming-light-and-dark).

### Testing

**First-time setup:**

```bash
npm run test:setup   # Install Playwright browser dependencies
```

**Run tests:**

```bash
npm test                    # Run all tests in watch mode
npm run test:unit           # Unit and component tests only
npm run test:storybook      # Storybook interaction tests only
npm run test:visual         # Visual regression tests only
npm run test:visual:report  # Visual regression tests with HTML report
npm run test:visual:update  # Update visual regression baseline screenshots
npm run coverage            # Generate coverage report
```

### Icons

Icon components are automatically generated from SVG files using SVGR. Icons
under `src/assets/icons/basics/` that are part of
[Google Material Symbols](https://fonts.google.com/icons) can be downloaded
using the provided script:

```bash
# Download one or more icons (basics directory by default)
npm run icons:download -- heart star music_note

# Download a filled variant (append :fill)
npm run icons:download -- account_circle:fill notifications:fill
```

Icon names must match the Google Material Symbols name (snake_case). Malformed
specs such as `name:fill:extra` or `:fill` are rejected with a clear error
message. After downloading, regenerate the React components:

```bash
npm run icons:generate
```

The icon components will also be regenerated automatically when you run
`npm run storybook` or `npm run build`.

#### Custom and brand icons

The following icons are **not** part of Google Material Symbols and must be
added manually by placing the SVG file in the appropriate directory:

| Icon                   | Directory          | Reason             |
| ---------------------- | ------------------ | ------------------ |
| `check-indeterminate`  | `basics/`          | Custom minimal SVG |
| `worldline-logo-large` | `basics/`          | Brand asset        |
| `worldline-logo-small` | `basics/`          | Brand asset        |
| `pdf-file`             | `file-types/`      | Custom SVG         |
| `american-express`     | `payment-methods/` | Brand asset        |
| `mastercard`           | `payment-methods/` | Brand asset        |

When adding a custom icon manually, use these SVG settings to stay consistent
with the rest of the icon set:

- Toggle **Fill** depending on the icon variant you need
- Set **Weight** to **300**
- Set **Grade** to **0**
- Set **Optical size** to **24px**
- Set **Style** to **Material Symbols (new)** and **Rounded**

### AI Integration

You can make the Storybook accessible to your AI agents by adding the Storybook
MCP server to your project. Storybook must be running locally for the server to
be available. See the
[Storybook MCP documentation](https://storybook.js.org/docs/ai/mcp/overview#docs)
for details.

```bash
npx mcp-add --type http --url "http://localhost:6006/mcp" --scope project
```

Once connected, you can prompt your AI agent with requests such as _"Show me how
to use the Aurora Alert component"_ or _"Create a sign-up form using Aurora
components"_.

### Technology Stack

| Layer         | Technology                        |
| ------------- | --------------------------------- |
| Framework     | React 19 + TypeScript             |
| Build tool    | Vite (with Rolldown)              |
| Testing       | Vitest + Playwright               |
| Documentation | Storybook v10                     |
| Design tokens | `@worldline/aurora-design-tokens` |
| Versioning    | Semantic Release (automated)      |

### Build & Release

```bash
npm run build      # Build the library for production
npm run lint       # Check code quality
npm run lint:fix   # Auto-fix linting issues
```

Releases are fully automated via the Jenkins pipeline:

- `develop` branch → Semantic Release → Auto-PR to `main`
- `main` branch → Storybook deployed to AWS

See [CI_CD_PIPELINE.md](./CI_CD_PIPELINE.md) for pipeline details.

### Infrastructure

The Storybook documentation site is deployed to AWS:

- **S3 + CloudFront** for static hosting
- **ACM certificate** with custom domains
  (`storybook.aurora.example.com`)
- **WAFv2 IP allowlist** for access control (office and VPN only)
- **Multi-region deployment** (us-east-1 for WAF/ACM, eu-west-1 for S3)

See [cfn/README.md](./cfn/README.md) for the full infrastructure architecture.

---

## Documentation

| Resource                                       | Description                                                   |
| ---------------------------------------------- | ------------------------------------------------------------- |
| [CI/CD Pipeline](./CI_CD_PIPELINE.md)          | Jenkins pipeline stages, branch strategy, and troubleshooting |
| [Infrastructure Architecture](./cfn/README.md) | CloudFormation stacks, security, and multi-region setup       |
| [Manual Deployment Guide](./cfn/DEPLOYMENT.md) | Step-by-step infrastructure deployment                        |
