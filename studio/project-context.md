# SEALED — Phase 04 approved

## Project: Fitness App
## Stack Decision Date: 2026-03-15

### Framework
- **Choice**: React 19 + Vite 8
- **Why**: Spec pre-decided. SPA, no SSR needed.

### Database
- **Choice**: IndexedDB via Dexie.js
- **Why**: Local-only, offline-first. No server.

### Styling
- **Choice**: Tailwind CSS 4

### Charts
- **Choice**: Recharts

### Validation
- **Choice**: Zod

### IDs
- **Choice**: nanoid

### PWA
- **Choice**: vite-plugin-pwa (Workbox)

### Timers
- **Choice**: Web Workers

### i18n
- **Choice**: React Context + JSON locale files (de/en)

### Testing
- **Choice**: Vitest

### Environment Variables
None — local-only app.
