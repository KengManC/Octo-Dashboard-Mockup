# Octo Ops Dashboard — Dynatrace SaaS custom app

A Dynatrace App Toolkit (`dt-app`) app that recreates the two Octo dashboard concepts as a
custom app on the Dynatrace platform:

| Route | View |
| --- | --- |
| `/journey` | **AI Ops Journey**: the end-to-end customer journey (7 layers), journey KPIs, application performance, the component dependency graph with a *Show correlation* toggle, infrastructure health, and AI insights/events. The tabs filter the sections. |
| `/executive` | **Executive Overview**: the mobile app KPI strip, customer journey funnel, top issues, login/account summary/QR Pay performance, mobile experience, business transactions, infrastructure health and Davis AI insights. |

The app uses Strato components (AppHeader, Page, Switch, Button), Strato icons and design tokens,
so it follows the user's light or dark theme. The charts are lightweight SVG components in `ui/app/components/charts.tsx`.

## Data

* **Mocked by default.** All figures live in `ui/app/data/mockData.ts`. Edit them to change the story.
* **Live data toggle (top right).** This runs DQL against Grail (`ui/app/data/useLiveData.ts`) and
  overlays real data where it exists. Widgets that switched to live data show a `Live · Grail` tag; the rest stay on mock data.
  * Services → Application Performance table, User Experience / Transaction Volume sparklines
  * Hosts (CPU/memory) → Infrastructure Health tables
  * Active Davis problems → Top Issues

## Run / deploy

1. `environmentUrl` in `app.config.json` points to `https://rha75589.apps.dynatrace.com/`.
2. Install and run locally. The dev server signs you in through SSO:
   ```bash
   npm install
   npm start
   ```
3. Deploy to the environment. You need the app-engine install permission:
   ```bash
   npm run deploy
   ```

The required scopes are declared in `app.config.json`: metrics, entities, events, logs and buckets read.
They are only used when the live data toggle is on. dt-app recommends Node.js 24.

## Automated deployment (GitHub Actions)

`.github/workflows/deploy.yml` builds and type-checks every pull request into `main`.
It deploys to `https://rha75589.apps.dynatrace.com` on every push to `main`, which includes merging a PR,
and on manual runs.

Before the first deploy, add **one** of these as repository secrets (Settings → Secrets and variables → Actions):

* `DT_APP_PLATFORM_TOKEN`: a platform token with scope `app-engine:apps:install`
  (Dynatrace → Account Management → Identity & access management → Platform tokens), **or**
* `DT_APP_OAUTH_CLIENT_ID` and `DT_APP_OAUTH_CLIENT_SECRET`: an OAuth client with scope `app-engine:apps:install`.

Every run on `main` (and every manual run) also saves the uploadable app package. Pull request runs only check
that the app builds, because packaging needs the Dynatrace credentials. Open the run under the **Actions** tab and download
`octo-ops-dashboard-<version>` from the **Artifacts** section at the bottom. GitHub delivers it as a zip that contains
`artifact.zip`: unzip it once, then upload `artifact.zip` to Dynatrace (Hub → upload custom app). To build the same
package locally, run `npx dt-app deploy --dry-run`; it is saved to `out/artifact.zip`.

To redeploy a change, bump `app.version` in `app.config.json`. App Engine rejects a version that is already installed.
