# image-upload-kit-studio

> Interactive code-to-UI studio & Sharp optimization playground for [`img-upload-kit`](https://www.npmjs.com/package/img-upload-kit) — built by [buildwithsherbo](https://www.buildwithsherbo.com/).

[![Live Demo](https://img.shields.io/badge/Live%20Demo-upload--kit.buildwithsherbo.com-0284c7?style=for-the-badge)](https://upload-kit.buildwithsherbo.com)
[![npm version](https://img.shields.io/npm/v/img-upload-kit?color=38bdf8&style=for-the-badge)](https://www.npmjs.com/package/img-upload-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)

---

## What is this?

**image-upload-kit-studio** is the official interactive developer playground for [`img-upload-kit`](https://github.com/MoElsherbiny/image-upload-kit).

Instead of static documentation, it lets developers:
1. **Watch the Code Write Itself**: Synchronized Shiki IDE typing code milestone-by-milestone (`<AnimatedImage />`, server upload route, and multi-platform upload UI across **React**, **Vue 3 / Nuxt 4**, **Angular**, and **React Native**) while the live preview mutates in real time at 60 FPS.
2. **Real Landscape Placeholders & 4-Layer Lab**: Built-in high-resolution landscape photographs pre-processed through `img-upload-kit/server`, showing side-by-side comparisons of **4-Edge Ambient Color**, **Client BlurHash**, **WebP LQIP Data URL**, and the final **Sharp AVIF/WebP asset**.
3. **Live Sharp Upload Sandbox**: Drop any photo (landscape, portrait, square, or logo) to run real Sharp size-guarding and watch the entire studio — Hero metrics, ambient glow, Shiki code tokens, and 4-layer Placeholder Lab — reflect your image immediately.

---

## Electron desktop setup

Open [the Electron section](https://upload-kit.buildwithsherbo.com/#electron) to generate an installation command for React, Vue, Angular or vanilla JavaScript. Choose local processing, an HTTPS backend or both. The preview option adds `--dry-run`. Run the command in your desktop app and follow the generated README to connect its entry points.

The browser demonstrates the upload and placeholder pipeline. Native file storage and sync run in [the Electron example](https://github.com/MoElsherbiny/image-upload-kit/tree/v2.4.0/examples/electron). Read [the SDK guide](https://github.com/MoElsherbiny/image-upload-kit/blob/v2.4.0/docs/ELECTRON.md) for account isolation, permissions and packaging.

## Tech Stack

- **Framework**: Vite 6 + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + custom cursor glow tokens
- **Syntax Highlighting**: Shiki fine-grained core (`github-dark-default`)
- **Animation**: Motion (`motion/react`)
- **Image Optimization**: `img-upload-kit/server` + Sharp (Vite dev/preview middleware & Vercel Serverless `api/upload.ts`)

---

## Quick Start

```bash
# 1. Clone repository
git clone https://github.com/MoElsherbiny/image-upload-kit-studio.git
cd image-upload-kit-studio

# 2. Install locked dependencies with Node 24
npm ci

# 3. (Optional) Re-generate static landscape samples via img-upload-kit/server
npm run prepare:samples

# 4. Start interactive studio (http://127.0.0.1:5173)
npm run dev
```

### Production Build

```bash
npm run build
npm test
npm run test:scroll  # Uses locally installed Google Chrome
npm run preview
```

---

## First paint

The production build renders the initial page with React at build time. The browser hydrates that HTML and loads the example panels on demand. Use `npm run build` for deployments so the generated HTML includes the headings, section links and initial CSS. The Vite development server mounts the same components in an empty root.

`npm test` checks the rendered sections and compressed startup budgets. `npm run test:scroll` also exercises the three code examples in Chrome.

## Scroll performance

The browser check runs against the built site at mobile and desktop sizes. It verifies thumbnail selection, stable section positions, highlighting, offscreen pause and resume, and pointer movement while scrolling. The frame-rate threshold catches severe stalls on shared CI runners. Measure actual frame rates on the devices you support.

## Author & Brand

- **Identity**: [buildwithsherbo](https://www.buildwithsherbo.com/)
- **Author**: Mohamed Elsherbiny ([@MoElsherbiny](https://github.com/MoElsherbiny))
- **Core Library**: [`img-upload-kit`](https://www.npmjs.com/package/img-upload-kit) v2.4.0 (`npx img-upload-kit@2.4.0 init`)

Distributed under the [MIT License](./LICENSE).
