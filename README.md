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

1. Set `environmentUrl` in `app.config.json` to your environment, e.g. `https://<env-id>.apps.dynatrace.com/`.
   The current value is a placeholder.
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
