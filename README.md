# ₪ Where's My Money? (Makdama)

**Tax and cash‑flow planning for freelancers in Israel. It turns the year‑end tax surprise into a live monthly number.**

🎬 **Demo video:** [`media/wheres-my-money-demo.mp4`](docs/media/wheres-my-money-demo.mp4)

## Screens
| Dashboard | Timeline | Reserve duty | Explain |
|---|---|---|---|
| ![](docs/media/01-dashboard.png) | ![](docs/media/02-timeline.png) | ![](docs/media/04-reserve.png) | ![](docs/media/05-explain.png) |

## What it does
- **One number that matters:** your expected refund or payment, updated with every entry.
- **12‑month timeline** of actual vs. forecast income and expenses.
- **Reserve‑duty centre:** tracks reserve‑duty pay, with a guard against counting it twice.
- **"How was this calculated?"** A full audit trail from income to income tax, National Insurance and health tax.
- **Confidence and range:** you see how certain the estimate is, not just a single figure.

## Under the hood
- **Tax rules are data, not code.** Rates live in dated, versioned rule packs (`IL-2026.json`), and the engine takes the rule pack as a parameter.
- **Pure calculation engine:** inputs → income tax → NI + health → uncertainty → range.
- **Local‑first and private:** data stays on the device, and you can export or wipe it at any time.
- **Ready for a backend:** a single data‑service seam switches between mock data and a FastAPI backend.

## Tech stack
- **Language:** JavaScript (ES modules, JSX) — ~95% of the codebase
- **Front end:** React · Vite · React Router · PWA
- **Backend example:** Python · FastAPI

## Run
```bash
npm install && npm run dev
```

> ⚠️ This is a planning and estimation tool, not an official tax calculation. Check the rates against official sources before relying on them.

## Technical documentation
Architecture, data model, rule packs and backend notes: **[docs/TECHNICAL.md](docs/TECHNICAL.md)**
