# מַקְדָּמָה (Makdama) — Frontend

תכנון מס ותזרים לעצמאים בישראל · **כלי הערכה ותכנון בלבד — לא חישוב מס רשמי.**

A privacy-first, local-first React + Vite app that turns an annual tax liability
from a year-end surprise into a live, explainable, monthly metric. Fully RTL,
Hebrew UI.

> ⚠️ All tax / National-Insurance / health-insurance rates are **illustrative
> defaults for 2026** and live only in a configurable, dated rule pack
> (`src/config/rulePacks/`). They are **not hard-coded** in the calculation
> engine and **must be verified** against the official sources (רשות המסים,
> המוסד לביטוח לאומי) before real use.

---

## Requirements

- **Node.js ≥ 18** (LTS recommended) and **npm ≥ 9**
- Any modern browser

Check your versions:

```bash
node -v   # should print v18.x or newer
npm -v
```

## Install & run (exact steps)

```bash
# 1. Enter the project folder
cd makdama

# 2. Install dependencies
npm install

# 3. (optional) create your env file
cp .env.example .env      # Windows: copy .env.example .env

# 4. Start the dev server
npm run dev
```

Vite prints a local URL (default **http://localhost:5173**). Open it in the browser.
The app runs entirely on bundled **mock data** — no backend required.

### Other scripts

```bash
npm run build     # production build → dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

## Open in VS Code

```bash
code makdama
```

Recommended extensions: **ESLint**, **Prettier**.

---

## Project structure

```
makdama/
├─ index.html                 # RTL document shell + Assistant font
├─ vite.config.js             # dev server + /api proxy to FastAPI
├─ .env.example               # data source + API base configuration
└─ src/
   ├─ main.jsx                # entry — Router + AppDataProvider
   ├─ App.jsx                 # route map (all screens)
   ├─ index.css               # base resets + responsive app shell
   │
   ├─ config/                 # ── configurable rules & constants ──
   │  ├─ constants.js         # provenance tags, statuses, scenarios, months
   │  ├─ rulePackRegistry.js  # registers dated rule packs per tax year
   │  └─ rulePacks/
   │     └─ IL-2026.json      # ⚠️ editable rates — NOT hard-coded in code
   │
   ├─ engine/                 # ── pure calculation engine (no I/O) ──
   │  ├─ index.js             # runCalculation() — deterministic step chain
   │  ├─ inputsLayer.js       # aggregate + apply scenario factor
   │  ├─ incomeTaxCalculator.js
   │  ├─ niHealthCalculator.js
   │  ├─ uncertaintyEngine.js # confidence, range, status colour
   │  └─ format.js            # ILS / Hebrew formatting
   │
   ├─ services/               # ── business logic / data access seam ──
   │  ├─ api.js               # FastAPI HTTP client (planned endpoints)
   │  ├─ dataService.js       # mock ⇆ api switch (single seam for the UI)
   │  ├─ storageService.js    # local-first storage, export & wipe
   │  ├─ rulePackService.js   # loads the dated rule pack
   │  └─ calcService.js       # orchestrates engine + derived alerts
   │
   ├─ data/                   # mock data (Dana, section 22) + alert templates
   ├─ context/AppDataContext  # profile + year data + rule pack + live calc
   ├─ hooks/useWhatIf.js      # live what-if recompute
   ├─ utils/validation.js     # form validation
   ├─ styles/tokens.js        # approved design tokens (colours, radii, type)
   ├─ components/
   │  ├─ ui/                  # Button, Card, KpiCard, ProgressBar, MiniBarChart,
   │  │                       # StatusPill, ProvenanceDot, Field, TabBar, States…
   │  ├─ layout/              # AppLayout, ScreenHeader
   │  └─ dashboard/           # DashboardClassic (1a) / OneNumber (1b) / Timeline (1c)
   └─ pages/                  # Dashboard, Timeline, WhatIf, Reserve, Explain,
                              # Entry, Settings, Onboarding, NotFound
```

### Separation of concerns

- **UI** (`components/`, `pages/`) — presentation only; reads from context.
- **Business logic** (`engine/`, `services/`) — pure calculators + orchestration.
- **Data** (`data/`, `services/dataService.js`, `storageService.js`) — where data
  lives. The UI never imports mock files or `fetch` directly; it goes through
  `dataService`.

---

## Screens (all preserved from the approved concept)

| Route | Screen |
|---|---|
| `/dashboard` | Dashboard — switch between **1a / 1b / 1c** in Settings |
| `/timeline` | Annual 12-month timeline |
| `/entry` | Quick income / expense entry (validated) |
| `/whatif` | What-if scenario planner (live sliders) |
| `/reserve` | Reserve-duty centre (double-count guard) |
| `/explain` | "How was this calculated?" audit trail |
| `/settings` | Profile, rule-pack version, privacy, export/delete |
| `/onboarding` | Setup wizard |

The three approved dashboard directions are all shipped as components; pick the
active one under **Settings → תצוגת לוח המחוונים**.

---

## Configurable calculation-rules layer

Rates are **never** written in the engine. To update them:

1. Edit `src/config/rulePacks/IL-2026.json` (brackets, NI/health rates, ceilings,
   credit-point value, surtax…).
2. Bump `version` and `updatedDate`; set `verified: true` once checked against the
   official source.
3. Add a new tax year by dropping a new JSON file and registering it in
   `src/config/rulePackRegistry.js`.

The engine receives the rule pack as a parameter (`runCalculation({ rulePack })`),
so the same code runs any year's rules.

---

## Connecting a FastAPI backend

The app is backend-ready. To switch from mock data to a live backend:

1. Set in `.env`:
   ```
   VITE_DATA_SOURCE=api
   VITE_API_BASE=/api
   VITE_API_TARGET=http://localhost:8000
   ```
2. Run your FastAPI server on `http://localhost:8000`. Vite proxies `/api/*` to it
   (see `vite.config.js`), so there are no CORS issues in development.
3. Implement the endpoints described in [`docs/BACKEND.md`](docs/BACKEND.md). A
   runnable stub is provided in [`backend-example/`](backend-example/).

All backend calls already flow through `src/services/api.js` and `dataService.js`
— no UI changes are needed to go live.

---

## Install as an app (PWA — all platforms)

The app is a **Progressive Web App**, so it installs like a native app on
**Android, iOS/iPadOS, Windows, macOS and Linux** — no app store required — and
works **offline** (the app shell is precached by a service worker).

```bash
npm run build     # produces dist/ with manifest.webmanifest + sw.js
npm run preview   # serve it locally to test install (http://localhost:4173)
```

Then, in the browser:

- **Android / Chrome / Edge / Desktop** — an **Install** icon appears in the
  address bar (or menu → *Install app* / *Add to Home screen*).
- **iOS / iPadOS (Safari)** — Share → **Add to Home Screen**.

To deploy for real, host the contents of `dist/` on any static host
(Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3…). A PWA **must be served
over HTTPS** for install + service worker to work (localhost is exempted).

App metadata lives in `vite.config.js` (`VitePWA({ manifest })`). Icons are
generated from a single source: `node scripts/gen-icons.mjs` → `public/`.

> ℹ️ **Service worker note:** this project uses a hand-written, dependency-free
> service worker (`src/sw.js`) via `injectManifest` instead of Workbox's
> `generateSW`. Workbox embeds absolute file paths into the generated worker,
> and the apostrophe in this folder's name (`where's my mony`) corrupts that
> output. The custom worker has no such dependency and builds anywhere.

### Native app stores (optional, later)

For actual **Google Play / Apple App Store** listings, wrap this same build with
[Capacitor](https://capacitorjs.com): `npm i @capacitor/core @capacitor/cli`,
`npx cap init`, `npx cap add android` / `npx cap add ios`, then
`npm run build && npx cap sync`. Publishing to the App Store requires a Mac +
Apple Developer account ($99/yr); Google Play requires a one-time $25 account.

## Notes

- Figures shown are computed live by the engine from the 2026 rule pack and the
  bundled demo data (Dana). Because the rates are illustrative, exact totals may
  differ from the round numbers in the concept mockup.
- This is a planning/estimation tool and **does not constitute tax advice, legal
  advice, or an official calculation.**
