# Fitness App — Specification

## Core Purpose
Local-only, offline-first PWA fitness tracker. Log workouts, build training plans, track body metrics, use timer tools. All data stays on device in IndexedDB. No backend, no accounts, no cloud.

## Actors

### User (Anonymous/Local)
- **Role**: Gym-goer tracking workouts
- **Auth**: None (local-only, no accounts)
- **Can**: Log sets, create exercises, build plans, track metrics, export data
- **Cannot**: Sync across devices, share data, access from another device

## Features

### Workout Logging (P0)
- Start workout in under 3 taps
- Log set (reps + weight) in under 2 seconds via custom numpad
- Optional RPE (1-10) and notes per set
- Session-level notes
- Active workout bar visible on all routes
- Rest timer auto-starts after set

### Exercise Catalogue (P0)
- Pre-seeded 40-60 exercises tagged by muscle group
- Custom exercise creation
- Favourite marking
- Filter by muscle group

### Training Plans (P0)
- Create plans with named days mapped to templates
- Set one plan as active (dashboard shows today's workout)
- Pre-built templates: PPL, Upper/Lower, Full Body
- Duplicate and modify plans

### Timers (P0)
- Configurable rest timer (30/60/90/120s/custom)
- HIIT interval timer (work/rest/rounds)
- Stopwatch for total workout duration
- All timers run in Web Worker (survive tab switch/lock screen)
- Audio + vibration alerts

### History & Progress (P1)
- Workout history filterable by exercise/muscle group
- Weight/volume charts per exercise (Recharts)
- Personal Records auto-detection (1RM Epley, max weight, max reps, max volume)
- Body weight + body fat tracking with charts
- Weekly/monthly training summary

### Data Management (P1)
- Export all data as JSON
- Import with Merge or Replace mode
- Zod validation on import

### i18n (P0)
- German default, English available
- All strings from locale JSON files
- Language toggle in settings

### PWA (P0)
- Installable to home screen
- Full offline capability
- ServiceWorker via vite-plugin-pwa

## Constraints

- **Hosting**: None — local PWA, no server
- **Auth**: None
- **Backend**: None — all IndexedDB
- **Privacy**: Zero network requests after initial load, zero telemetry
- **Performance**: FCP < 1s, TTI < 2s, bundle < 200kb gzip
- **UI**: Dark-only, OLED-optimized, mobile-first (375-430px), 48px min touch targets
- **Input**: Custom numpad for weight/reps, no system keyboard

## Tech Stack (Pre-decided)

| Layer | Technology |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS |
| Database | IndexedDB via Dexie.js |
| Validation | Zod |
| Charts | Recharts |
| PWA | vite-plugin-pwa (Workbox) |
| Timers | Web Workers |
| IDs | nanoid |
| i18n | React Context + JSON locale files |

## Non-Goals (v1)
- Cloud sync / multi-device
- User accounts / auth
- Light mode
- AI workout suggestions
- Nutrition tracking
- Wearable integration
- Push notifications
