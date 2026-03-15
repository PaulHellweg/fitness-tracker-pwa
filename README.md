# Fitness Tracker PWA

Local-only, offline-first PWA fitness tracker. All data stays on your device. Zero backend, zero telemetry, zero tracking.

## Features

- **Workout Logging** — Custom numpad, log a set in under 2 seconds
- **50 Exercises** — Pre-seeded (German), 7 muscle groups, favourites
- **Training Plans** — Push/Pull/Legs, Upper/Lower, Full Body templates
- **Timers** — Rest timer (30/60/90/120s), HIIT interval timer, stopwatch
- **Progress Charts** — Weight/volume per exercise over time (Recharts)
- **Personal Records** — Auto-detected (1RM Epley, max weight, max reps, max volume)
- **Body Metrics** — Weight + body fat tracking with charts
- **History** — Filterable workout history with session detail
- **Export/Import** — JSON backup with Zod validation
- **i18n** — German (default) + English
- **PWA** — Installable, fully offline, ServiceWorker
- **Dark Only** — OLED-optimized, 48px+ touch targets, gym-ready

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS 4 |
| Database | IndexedDB (Dexie.js) |
| Charts | Recharts |
| Validation | Zod |
| PWA | vite-plugin-pwa (Workbox) |
| Timers | Web Workers |
| i18n | React Context + JSON locales |
| IDs | nanoid |

## Quick Start

```bash
cd app
npm install
npm run dev
# Open http://localhost:5173
```

## Design

Brutalist Gym — pure black (#000), electric green accent (#39ff14), massive touch targets. Built for sweaty fingers and gym gloves.

## Privacy

- Zero network requests after initial load
- No analytics, no error tracking, no third-party scripts
- All data in IndexedDB on your device
- Export creates a local JSON file — treat it as sensitive

## Status

**Complete** — All features implemented.

## License

MIT
