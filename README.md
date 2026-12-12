<p align="center">
  <a href="#launch-paeoc"><img src="docs/media/paeoc-landing.svg" alt="PAEOC landing preview showing the simulated Command Center" width="1080"></a>
</p>

<h1 align="center">Personal AI Engineering Operations Center</h1>

<p align="center">An interactive engineering operations dashboard for exploring repositories, releases, and human-reviewed AI missions in one simulated workspace.</p>

<p align="center">
  <a href="#launch-paeoc">Quick start</a> ·
  <a href="#workspace-tour">Workspace</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#verification">Verification</a> ·
  <a href="#development-roadmap">Roadmap</a>
</p>

## Overview

PAEOC brings source control, delivery, security, infrastructure, and agent operations into a single interface. Start in the **Command Center**, inspect a repository or pipeline, queue a simulated AI mission, and move to **Notifications & Approvals** to rehearse a human review.

The Next.js dashboard includes a public simulation and an optional signed-in AI missions workspace. Dashboard fixtures reset on reload. The AI workspace uses Firebase for identity and run history and OpenAI for release summaries when configured.

> The animated SVG above is an illustration of the app. Select it to jump to the local launch instructions.

## Launch PAEOC

### Prerequisites

| Requirement | When you need it | Check |
| --- | --- | --- |
| Git | Clone the repository | `git --version` |
| Node.js **20.9+** and npm | Install, develop, and build | `node --version` and `npm --version` |
| Chromium | Run the Playwright suite | Install through Playwright below |

Use a supported Node.js LTS release that meets the minimum. On Windows, use Git Bash or WSL for the commands below.

### Install and run locally

```bash
git clone https://github.com/pasha01118/paeoc.git
cd paeoc
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000/), or use the URL printed by Next.js. The development server listens on all interfaces. For loopback-only access, run `npx next dev --hostname 127.0.0.1`.

1. Open **Command Center** and inspect the overview.
2. Open **Repositories**, try the filters, and switch views.
3. Open **AI Operations** to create and inspect a simulated mission.
4. Open **Notifications & Approvals** to exercise the review controls.

On a phone, use **Home**, **Missions**, **Repositories**, **Alerts**, and **More**. The last shortcut opens the full section list.

### Build and run the production server

```bash
npm run build
npm run start -- --hostname 127.0.0.1 --port 8080
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080/). Deploy the repository as a Next.js project on Vercel or another host that supports the Node.js runtime.

| Entry point | Use it for | Behavior |
| --- | --- | --- |
| `npm run dev` | Editing and iterating | Next.js development server |
| `npm run build` then `npm run start` | Sharing or validating the current app | Next.js production server with the authenticated mission API |
| [`Index.html`](Index.html) | Inspecting the original prototype | Standalone historical version with CDN dependencies |

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| `npm ci` fails | Check the Node version and run from the folder containing `package-lock.json`. Read the first npm error before changing dependencies. |
| Browser shows raw files or missing assets | Launch the built app with `npm run start` from the repository root. |
| Port already in use | Close the other process or use another port for manual previews. The Playwright suite expects its own server on port 4184. |
| Playwright cannot launch Chromium | Run `npx playwright install chromium`. On Linux, install browser system dependencies if Playwright reports missing libraries. |
| Demo changes disappear after reload | Session mutations live in memory and reload restores the fixture data. |

## Workspace tour

| Area | Sections | What to try |
| --- | --- | --- |
| Operations and review | Command Center, AI Operations, Agent Workforce, Notifications & Approvals | Inspect the overview, queue missions, review results, and decide simulated approval requests. |
| Code and delivery | Repositories, Pull Requests, CI/CD & Workflows, Deployments | Search repositories, filter pull requests, inspect runs, and start simulated workflow and deployment actions. |
| Reliability and integrations | Security Center, Infrastructure, API & Integrations | Inspect findings, refresh the infrastructure view, and toggle mock integrations. |
| Coordination and reporting | Automations, Email Intelligence, Project Management, Documentation, Analytics & Reports | Create a rule, rehearse composing email, move projects, and inspect generated demo artifacts. |
| Preferences | Settings | Adjust profile and display preferences for the current session. |

### Responsive layouts

| Phone | Tablet | Desktop |
| --- | --- | --- |
| Fixed bottom shortcuts and a full section drawer | Expandable navigation rail | Persistent, collapsible sidebar |
| Readable cards and lists for dense tables | Adaptive layouts with access to all sections | Full tables where space allows |
| Full-screen detail overlays and touch-friendly controls | Room for touch and keyboard use | Dashboard and details across a wider canvas |

## Architecture

### Repository map

```mermaid
flowchart TD
    Repo["PAEOC repository"] --> App["src/app · Next.js entry and responsive shell"]
    Repo --> Legacy["src/legacy · Views and simulation"]
    Repo --> Tests["tests · Playwright regression suite"]
    Repo --> Docs["docs/media · README illustrations"]
    Repo --> Prototype["Index.html · Original prototype"]
```

### Browser execution

```mermaid
flowchart TD
    Export["Static export"] --> Dashboard["Dashboard mounts the client runtime"]
    Dashboard --> Navigation["Section selection"]
    Navigation --> View["Render the requested view"]
    View --> Action["Simulated action or review"]
    Action --> State["Update in-memory fixture state"]
    State --> View
```

| Layer | Source | Responsibility |
| --- | --- | --- |
| App entry | [`src/app/`](src/app/) | Next.js layout, browser mount, shell, responsive CSS, typed section metadata |
| Views | [`views.js`](src/legacy/views.js), [`components.js`](src/legacy/components.js) | Section markup and shared presentation helpers |
| Browser runtime | [`runtime.js`](src/legacy/runtime.js) | Navigation, event handlers, dialogs, filters, and simulated mutations |
| Data | [`simulation.js`](src/legacy/simulation.js) | Browser-local fixtures for repositories, runs, missions, and the other sections |
| Presentation | [`charts.js`](src/legacy/charts.js), [`icons.js`](src/legacy/icons.js) | Chart.js lifecycle and Lucide icons |
| Build | [`next.config.ts`](next.config.ts), [`package-lock.json`](package-lock.json) | Static export and reproducible dependency resolution |

### Architecture flashcards

<details>
<summary><strong>01 · What does Next.js own?</strong></summary>

The App Router supplies the page and layout. `Dashboard.tsx` mounts the existing dashboard runtime in the browser. Individual views still use the retained JavaScript modules.

</details>

<details>
<summary><strong>02 · Where do navigation labels live?</strong></summary>

[`sections.ts`](src/app/sections.ts) defines the typed section registry and the phone shortcuts. Home opens Command Center, Missions opens AI Operations, and Alerts opens Notifications & Approvals.

</details>

<details>
<summary><strong>03 · Where does demo state live?</strong></summary>

[`simulation.js`](src/legacy/simulation.js) supplies fixtures and [`runtime.js`](src/legacy/runtime.js) applies simulated updates in memory. Reloading restores the initial dataset.

</details>

<details>
<summary><strong>04 · Where would I change a section?</strong></summary>

Change its template in [`views.js`](src/legacy/views.js), reuse presentation helpers in [`components.js`](src/legacy/components.js), and update [`runtime.js`](src/legacy/runtime.js) when an action changes. Extend the regression coverage when the behavior changes.

</details>

<details>
<summary><strong>05 · What does the production host run?</strong></summary>

The Next.js production build runs the dashboard and the Node.js mission API. Charts, icons, styles, and fonts load from bundled assets.

</details>

<details>
<summary><strong>06 · How do I validate a responsive change?</strong></summary>

Build the export, run Playwright, and inspect the affected section at the smallest phone width and its relevant tablet and desktop widths.

</details>

## Verification

<p align="center"><img src="docs/media/verification.svg" width="960" alt="Responsive verification runs 17 sections at eight viewports for 136 section checks"></p>

```bash
npm run build
npm run typecheck
npx playwright install chromium
npm test
```

The [Playwright suite](tests/responsive.spec.ts) starts Next.js on loopback and covers eight viewport configurations plus focused interaction and authentication-boundary tests. It checks all 17 sections, horizontal overflow, clipped controls, navigation clearance on phones, and representative simulation actions. Set `PAEOC_CHROMIUM` to a compatible Chromium executable when using an existing local install.

The responsive frontend commit passed the production build, TypeScript check, and all 11 Chromium tests. Touch coverage uses browser emulation.

## Development roadmap

The shipped milestones reflect the repository today. Proposed milestones describe a possible sequence for future development.

| Milestone | Status | Scope | Completion signal |
| --- | --- | --- | --- |
| Standalone prototype | Shipped | Original command-center mockup and fixture workflows | Prototype is preserved in `Index.html` |
| Responsive Next.js dashboard | Shipped | 17 sections, adaptive navigation, production build, Chromium regression suite | Development and production preview commands work and the dashboard regression suite passes |
| Cross-browser demo hardening | Proposed next | Firefox and WebKit coverage, keyboard and focus review, clearer demo state transitions | Core workflows pass across browsers with no critical navigation or focus defects |
| Typed workflow migration | Proposed | Move one vertical slice at a time into typed React components and explicit state transitions | Each migrated slice keeps interaction parity and passes responsive checks |
| Optional persistent demo workspace | Proposed | Define an explicit save/reset model for sample data and evaluate persistence requirements | Save and reset behavior is predictable and isolated from any real systems |

## Contributing and license

Open an [issue](https://github.com/pasha01118/paeoc/issues) for a bug or proposal. Include the affected section, viewport, reproduction steps, and expected behavior. Before submitting a change, run the build and the checks above.

Released under the [MIT License](LICENSE).

## Firebase cloud mission drafts

The Firebase integration stores AI Operations mission drafts in Cloud Firestore. Google sign-in identifies the owner. Open **AI Operations → Cloud mission drafts**, sign in, and use **Save current form**. Your latest 25 drafts can be loaded into the form or deleted. The **Queue Mission** action continues to run locally as a simulation. Drafts store the four mission fields and a server timestamp.

### Set up a Firebase project

1. Create a project on the [Firebase Spark plan](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans). Create a Cloud Firestore Standard database in production mode and leave billing disabled.
2. Under **Authentication → Sign-in method**, enable **Google**. Add your deployment hostname under **Authentication → Settings → Authorized domains**. Add `localhost` for local Google sign-in if needed.
3. Register a Firebase web app in **Project settings → General**. Copy `.env.example` to `.env.local` and fill it with the web app values. For a hosted build, configure the same four `NEXT_PUBLIC_FIREBASE_*` values before building. These are public web SDK settings. Keep service-account keys out of the browser and repository.
4. Publish [`firestore.rules`](firestore.rules) in the Firestore **Rules** tab before enabling the app. Use a dedicated Firebase project for PAEOC. The rules only allow each signed-in user to create, list, read, or delete their own mission drafts, with bounded queries and validated fields.
5. Restart `npm run dev` locally or rebuild the hosted app. The cloud-draft button appears when all four settings are present. If they are absent, the dashboard remains a local simulation.

The integration uses point-in-time reads instead of a realtime listener. Firebase usage is subject to the [Firestore free quotas](https://firebase.google.com/docs/firestore/pricing). Use the Firebase console to monitor usage.

To test the rules locally, run the Firestore emulator with Java 21 available:

```bash
npx firebase-tools@15.39.0 emulators:exec --only firestore --project demo-paeoc 'node --test tests/firestore.rules.test.mjs'
```

## Connect the AI missions workspace

1. Enable Firebase Google sign-in and authorize the app hostname. See the Firebase setup above. The project support email may be visible on Google's sign-in screen.
2. Configure server-side Firebase Application Default Credentials or put the credential JSON in the server-only `FIREBASE_SERVICE_ACCOUNT_JSON` variable. Use an identity scoped to this project's Firestore. The mission API verifies Firebase user tokens and uses the verified UID to scope data access.
3. Set the server-only `OPENAI_API_KEY`, an accessible `OPENAI_MODEL`, and `PAEOC_AI_ALLOWED_UIDS` with the comma-separated Firebase UIDs allowed to use this API. The allowlist limits access to explicitly approved users. Login works before a UID is added, so an administrator can find it in the Firebase Authentication users list.
4. Rebuild and open **AI Operations → Open AI missions**. Sign in at `/login`, paste release notes, and select **Draft a release summary**. The server stores the result and status in the signed-in user's mission history. Source notes are sent to OpenAI and are not written to Firestore by this feature. There is a limit of ten runs per user per UTC day.

The server exposes `GET /api/missions` for private run history and `POST /api/missions` for the release summary task. Existing mission drafts are separate from run history. The other dashboard workflows still use the demo fixtures.
