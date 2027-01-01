# Development

The app is a React page and a small server function (Hono). Both run in one Cloudflare Worker, at the same address.

## Requirements

- Node.js, version as in `.nvmrc` (24.15 or newer also works)
- No Cloudflare account is needed for local work

## Commands

| Command                            | What it does                                               |
| ---------------------------------- | ---------------------------------------------------------- |
| `npm ci`                           | Install the packages                                       |
| `npm run dev`                      | Run page and server function together, with live reload    |
| `npm run build`, `npm run preview` | Build, then run the build locally                          |
| `npm test`                         | Run the tests                                              |
| `npm run format`                   | Format all files                                           |
| `npm run check`                    | Everything CI checks. Run it before you push               |
| `npm run deploy`                   | Build and deploy from your computer. Normally CI does this |

The service worker (offline use, update message) only exists in the build. Use `npm run preview` to try it.

## Folders

- `src/`: the React page
- `worker/`: the server function. It answers everything below `/api/`
- `shared/`: types that both use
- `public/`: icons
- `scripts/`: the smoke test that CI runs after a deployment
- `wrangler.jsonc`: the Cloudflare configuration

## Deployment

`.github/workflows/ci.yml` checks and builds every pull request. On `main` it then deploys exactly the build that was tested, and checks that the page and `/api/hello` work and run the new commit. The address is shown in the summary of the run.

Without the two secrets below, the deployment is skipped and the run stays green.

### One-time setup

1. Cloudflare: open **Workers & Pages** once and choose a `workers.dev` subdomain. Without it, the first deployment fails.
2. Cloudflare: create an [API token](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) with the template **Edit Cloudflare Workers**, only for this account. Add the account permissions **D1: Edit** and **Queues: Edit**, which the template lacks and the next steps of phase 1 need. Also copy the account ID.
3. GitHub, as the owner of the repository: under **Settings > Environments**, create `production` and allow deployments only from `main`.
4. GitHub: add the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to this environment.
5. GitHub: under **Actions > CI**, choose **Run workflow** on `main`.

### Secrets and variables for the server function

- Values that are not secret: add them as `vars` in `wrangler.jsonc`.
- Secrets: run `npx wrangler secret put NAME`, or add them in the Cloudflare dashboard. They stay in place when CI deploys.
- On your computer: put secrets into the file `.dev.vars` (one `NAME=value` per line). Git ignores it.

Never put secrets into `src/` or `vite.config.ts`: everybody can read what ends up in the page.

### Roll back

- Normal way: revert the commit on `main`. CI deploys the older state.
- Fast way: run `npx wrangler rollback`, or choose an older version under **Deployments** of the Worker in the Cloudflare dashboard. The next push to `main` deploys the newest code again, so also revert the commit.
