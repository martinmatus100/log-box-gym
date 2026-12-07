# Changelog

## [2.0.0] - 2026-12-06

### Added
- Scouter lens style: screen tinted green (Bardock) or pink (Vegeta) with yellow text, Silkscreen/VT323 fonts.
- Target markers (red, blue on Vegeta) on hover/focus/active elements; yellow corner triangle (top left) on cards.
- Count-up animation for numbers in Stats (`CountUp` component).
- New "crosshair + dumbbell" logo in yellow on green (header, favicon); PNG app icons for Android (192/512, maskable) and iOS (apple-touch-icon) with the same look.
- Gym fee payments: record date and amount from Train; one payment per day (saving again replaces it).
- Monthly calendar in Stats with month navigation, completed routines and payments ($ in blue).
- Fee payments list in Stats, with delete confirmation.
- "Repeat previous weight" and "Bodyweight" buttons in the workout runner.
- i18n: UI written in English, Spanish translations in `src/i18n/es_ES.csv`, `npm run i18n:check` script.
- Payments are included in JSON export/import.
- **Power** section: power level computed from completed routines (weight × reps ÷ 10, +50 per personal record, +2 per to-failure rep; bodyweight counts as 20 kg), with count-up reading, scan animation, ranks and progress to the next rank. `npm run power:check` verifies the formula. It is the first tab and the app opens on it.
- Power scale in the README: Earthling (0), Martial artist (500), Elite soldier (2,000), Saiyan warrior (5,000), Super Saiyan (10,000), Super Saiyan 2 (20,000), Super Saiyan 3 (40,000), Super Saiyan God (80,000).
- Stats charts: monthly fee spending and power level progress.

### Changed
- "Calendar" section renamed to **Train**; the weekly calendar strip was removed.
- Folders renamed: `features/calendar` → `features/training`, `features/dashboard` → `features/stats`.
- Formatting helpers moved from `shared/utils/storage.ts` to `shared/utils/format.ts`.
- Preset exercise names are defined in English and saved translated to the active language.
- Larger text sizes.
- Elements show only their top and right borders (header, bottom nav and the Power crosshair keep all four).
- PWA background and browser theme color changed to green (`#0C5C24`).
- Workout runner: the selected exercise tab uses the outlined yellow style (with corner triangles) instead of a solid yellow fill.
- `danger` buttons use a translucent dark background with a red outline; the **Finish** button is smaller.
- Rest timer uses the same round crosshair as the Power reading (thick border, side arrows, scan line); its **+15s** and **Skip** buttons use the app's button styles.
- `data-testid` renames: `tab-calendar` → `tab-training`, `tab-dashboard` → `tab-stats`, `calendar-title` → `training-title`, `dashboard-title` → `stats-title`.

### Removed
- Summary cards in Stats (this week, streak, exercises, routines) and the `StatCard` component.
- "Recent workouts" list in Stats.
- Unused `CalendarView` component and duplicated helpers.

### Fixed
- Finishing a workout completed every pending workout of any date.
- Dates were computed in UTC, saving late-night workouts on the next day.
- Modals were hidden behind the bottom navigation.
- Routine rest times always showed "1:30" or "2:00".
- Export and Import buttons in Stats had their icons swapped.
- Power screen crashed with workouts saved by older versions (sets not stored as a list); those exercises are now skipped.

## [1.1.0]

- Supersets, weight per set, to-failure exercises and `data-testid` attributes.
