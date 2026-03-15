# Fitness App — Architecture

## Design Language: Brutalist Gym

Dark, industrial, fast. Like a stopwatch, not a lifestyle app.

- **Background**: Pure black (#000) and near-black (#0a0a0a)
- **Surface**: Dark grey (#141414)
- **Accent**: Electric Green (#39ff14) — PRs, active states, CTAs
- **Danger**: Hot Red (#ff3b3b) — delete, discard
- **Text**: White (#fff) primary, grey (#888) secondary
- **Shapes**: Sharp corners on buttons (4px max), large radii on cards (16px)
- **Touch targets**: 48px minimum, primary actions 56px+
- **Typography**: System font stack, bold weights, large sizes
- **Principle**: If you can't tap it with gym gloves, it's too small

## Pages

### Dashboard (/)
- Today's plan (from active training plan)
- "Start Workout" button (hero size, 56px tall)
- "Repeat Last Workout" quick action
- Active session bar (if workout in progress)

### Active Workout (/workout)
- Exercise list with logged sets
- Custom numpad for reps/weight input
- RPE selector (1-10 tap)
- Rest timer (auto-starts after set)
- Add exercise button
- Finish workout button

### Exercise Catalogue (/exercises)
- Favourites section at top
- All exercises grouped by muscle group
- Search/filter
- Add custom exercise

### History (/history)
- Sessions list by date
- Volume summary per session
- Filter by exercise/muscle group
- Tap to view session detail

### Plans (/plans)
- List of training plans
- Active plan highlighted
- Pre-built templates section
- Create/duplicate/edit plan

### Progress (/progress)
- Exercise charts (weight/volume over time)
- Personal Records list
- Body metrics chart
- Weekly/monthly summary

### Timer (/timer)
- Rest timer with presets
- HIIT interval timer
- Stopwatch

### Settings (/settings)
- Language toggle (DE/EN)
- Default rest duration
- Auto-start timer toggle
- Haptic feedback toggle
- Export/Import data
- Reset all data

## Navigation

- Bottom tab bar: Dashboard, Workout, History, Progress, Timer
- Settings accessible from Dashboard gear icon
- Active workout bar overlays bottom nav when session active

## Shared Components

| Component | Description |
|-----------|-------------|
| BottomNav | 5 tabs, 56px tall, shifts up when active workout bar visible |
| ActiveWorkoutBar | Elapsed time, exercise count, tap to return to workout |
| NumPad | Custom numeric input, large buttons, replaces system keyboard |
| RPESelector | 1-10 horizontal tap selector |
| RestTimer | Countdown with presets, audio/vibration alert |
| ExerciseCard | Exercise name, muscle group tags, favourite star |
| SetRow | Reps x Weight display with edit/delete |
| Toast | PR notification, save confirmation |
