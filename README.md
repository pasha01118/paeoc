# PAEOC frontend

Personal AI Engineering Operations Center is a frontend simulation. The supplied dashboard and its 17 operational sections run as a static Next.js export. Changes made through the mock controls last for the browser session and reset on reload.

## Run the project

Use Node.js 20.9 or later and npm.

```sh
npm ci
npm run dev
```

## Build and preview the production export

```sh
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory out
```

Open [localhost:8080](http://127.0.0.1:8080/). The separate static preview archive already contains the build. Extract it and serve the directory containing `index.html` at the root of any static HTTP server. No API routes, environment variables, or service configuration are necessary.

## Source map

| Path | Responsibility |
|---|---|
| `src/app/layout.tsx`, `page.tsx`, `Dashboard.tsx` | Next.js entry point and the mounted dashboard |
| `src/app/sections.ts` | Typed section registry and phone shortcuts |
| `src/app/shell.ts`, `globals.css` | Existing interface shell, navigation layout, safe-area spacing, dialog and card styling |
| `src/legacy/views.js`, `components.js` | Retained section views and reusable UI templates |
| `src/legacy/simulation.js` | Existing mock records and tuple layouts |
| `src/legacy/runtime.js`, `charts.js`, `icons.js` | Session actions, detail dialogs, chart lifecycle, and icons |
| `tests/responsive.spec.ts` | Viewport and interaction regression coverage |

The Next.js and TypeScript app boundary mounts the retained JavaScript view and action modules. The section registry provides a typed migration point for individual React views. No all-at-once rewrite of the 17 operational screens is required.

Inter, Chart.js, Tailwind, Lucide, Next.js and React are pinned through the package manifest and lockfile. The production export serves all runtime assets locally.

## Verify

```sh
npm run build
npm run typecheck
npx playwright install chromium
npm test
```

Tests serve the production export over loopback. Set `PAEOC_CHROMIUM` to an existing compatible Chromium executable if needed.

## Original prototype

`Index.html` preserves the original standalone prototype. Use the Next.js entry point above for the responsive dashboard.
