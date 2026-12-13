# PAEOC

Personal AI Engineering Operations Center brings a private work board, repository activity, and a release-summary task together in a responsive Next.js workspace.

| Screen | Source and behavior |
| --- | --- |
| Account | Google sign-in through Firebase Authentication |
| Work board | Create private work items and set their status. The board lists the latest 50 items from Firestore. |
| GitHub activity | Read the configured repository, open pull requests, workflow runs, and deployment records. The screen shows data returned by GitHub and identifies unavailable sections. |
| AI missions | Draft a release summary using OpenAI and revisit private Firestore run history. |

GitHub activity is read-only. The workspace has no controls for triggering deployments, sending mail, running audits, or executing background automations. The original standalone prototype is available in [Index.html](Index.html) as project history.

## Run locally

```bash
npm ci
npm run dev
```

For a production build, run `npm run build` and `npm run start`. Use a Next.js host with the Node.js runtime.

## Configure the connected workspace

1. Register a Firebase web app, enable Google sign-in, authorize the app hostname, and publish [firestore.rules](firestore.rules). Use the Firebase web SDK values in [.env.example](.env.example).
2. Configure Firebase server access through Application Default Credentials or the server-only `FIREBASE_SERVICE_ACCOUNT_JSON` variable. Enable access with comma-separated Firebase user IDs in `PAEOC_WORKSPACE_UIDS`. Obtain each user's UID from Firebase Authentication after their first sign-in.
3. Set `PAEOC_GITHUB_REPOSITORY` to a single `owner/name`. Public repositories can be read without a token, subject to GitHub limits. For a private repository, set a server-only fine-grained `PAEOC_GITHUB_TOKEN` restricted to that repository with read access to metadata, pull requests, actions, and deployments. Every approved workspace user can see the configured repository.
4. Set the server-only `OPENAI_API_KEY` and `OPENAI_MODEL`, and put approved AI users in `PAEOC_AI_ALLOWED_UIDS`. The AI endpoint verifies a Firebase token and limits each account to 10 runs per UTC day. Release notes are sent to OpenAI. Firestore stores the result and run status.
5. Rebuild after changing Firebase's public web settings. Deploy server-only settings in the host environment. Keep credentials out of Git and browser bundles.

## Verify

```bash
npm run build
npm run typecheck
npx playwright install chromium
npm test
```

For a configured test project, sign in with two approved test accounts. Create or update a work item, reload, and verify only its owner sees it. Compare GitHub activity to the configured repository. Run one release summary and reopen the result. Separately verify that a signed-out request cannot call any workspace API.

### Integration gallery

Open **API & Integrations** in the dashboard or visit `/integrations`. The gallery includes built-in platform views and skills alongside setup guides for external plugins and MCP clients.

| Platform | Server configuration | Workspace access |
| --- | --- | --- |
| GitHub | Set `PAEOC_GITHUB_REPOSITORY` to `owner/name`. Set `PAEOC_GITHUB_TOKEN` for private repositories or authenticated API access. A fine-grained token can be limited to the selected repository with read access to metadata, pull requests, Actions and deployments. The API also accepts a classic token. | Repository, open PR, workflow run and deployment views |
| Vercel | Set `PAEOC_VERCEL_TOKEN` and `PAEOC_VERCEL_PROJECT_ID`. Set `PAEOC_VERCEL_TEAM_ID` for a team project. Choose the narrowest available token scope. | Recent production and preview deployments |

Both platform views use the existing Firebase workspace authorization. Set `PAEOC_WORKSPACE_UIDS` to the permitted Firebase user IDs and configure Firebase Admin on the server. Store tokens as server environment variables in Vercel or `.env.local` for local development. Redeploy after changing hosted environment variables. MCP entries open the provider's setup guides for an external client.
