# Log Box Gym

<div align="center">

![Logo](./public/icons/icon-192.png)

**Mobile-first PWA fitness tracker for hybrid weightlifting and boxing training**

![Version](https://img.shields.io/badge/version-2.0.0-FFE600)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-5.0-CC4333?logo=zustand)](https://zustand.demo.pm)

</div>

---

## Features

| Feature | Description |
|---------|-------------|
| **Train** | Add today's routines, run them set by set and log weight & reps |
| **Workout Runner** | Real-time set tracking with a rest timer that survives reloads |
| **Quick weight input** | Repeat the previous set's weight or log a set as bodyweight |
| **Gym fee payments** | Record when you paid the gym and how much (one payment per day) |
| **Routines** | Create routines with exercises, sets, reps, rest times and reordering |
| **Supersets** | Group two or more exercises as a single unit |
| **Failure Tracking** | Log reps achieved on exercises performed to failure |
| **Monthly calendar** | See which days you completed a routine (and which one) and when you paid |
| **Power level** | Every completed routine adds power (work done + personal records); ranks from Earthling to Super Saiyan God |
| **Progress Charts** | Weight progress, last vs best per routine, to-failure reps, monthly fee spending and power level |
| **Backup** | Export/import all data as JSON plus automatic local backups |
| **Scouter themes** | The screen looks through a scouter lens: green (Bardock) or pink (Vegeta), always with yellow text |
| **i18n** | UI written in English with Spanish translations from a CSV file |
| **PWA** | Installable on mobile with its own app icon |

---

## What's New in v2.0

### New navigation
- Tabs: **Power** (first, the app opens here), **Train**, **Routines**, **Stats**.
- The **Calendar** tab is now **Train**: it focuses on today's routines and the workout runner.
- The weekly calendar strip was removed; the history now lives in **Stats**.

### Stats
- **Monthly calendar** with month navigation (up to the current month). Days with a completed routine are highlighted; days with a fee payment show a blue **$**. Tap a day to see the routine and the amount paid.
- **Fee payments** list with date and amount, with delete confirmation.
- The four summary cards (this week, streak, exercises, routines) were removed.
- Bodyweight sets are shown as "Bodyweight" instead of "0kg".

### Power level
- New **Power** tab with a scouter-style reading: a round crosshair with a scan line, your rank, the power number counting up and how much is left for the next rank.
- How it is measured, per completed routine:
  - weight × reps of every set ÷ 10 (bodyweight sets count as 20 kg),
  - +50 for each exercise where you beat your best estimated strength (Epley 1RM; the first time only sets the baseline),
  - +2 per rep on to-failure exercises.
- Power scale (ranks):

  | Rank | Power from |
  |------|-----------:|
  | Earthling | 0 |
  | Martial artist | 500 |
  | Elite soldier | 2,000 |
  | Saiyan warrior | 5,000 |
  | Super Saiyan | 10,000 |
  | Super Saiyan 2 | 20,000 |
  | Super Saiyan 3 | 40,000 |
  | Super Saiyan God | 80,000 |

  As a reference, a routine of 4×10 with 20 kg + 3×8 with 40 kg gives 176 power.
- Computed from your saved workouts, so it includes your history. Check the formula with `npm run power:check`.
- Stats adds **monthly fee spending** and **power level progress** charts; the "Recent workouts" list was removed.

### Train
- **Gym payment** button: records the payment date (pre-filled with today) and amount. Saving again for the same date replaces the amount.
- **Repeat** the previous set's weight and **Bodyweight** buttons next to the weight input.

### Look & feel
- Scouter lens style: the whole screen is tinted green or pink with yellow text, lens vignette and soft scanlines.
- Fonts: Silkscreen for titles and VT323 for text and numbers.
- A yellow corner triangle (top left) on cards; red target markers (blue on Vegeta) show where you are interacting (hover, focus, press).
- Numbers in Power and Stats count up like a power-level reading.
- Theme switch in the header (green Bardock / pink Vegeta), saved with your settings.
- New "crosshair + dumbbell" logo in yellow on green (header, favicon, PNG icons for Android and iOS home screens).

### Internationalization
- All UI text is written in English in the code and translated with `t()`.
- Spanish translations live in [`src/i18n/es_ES.csv`](src/i18n/es_ES.csv). The language follows the browser.

### Fixes
- Finishing a workout only completes that workout (it used to complete every pending one).
- Dates use local time instead of UTC (late-night workouts were saved on the next day).
- Modals are no longer hidden behind the bottom navigation.
- Routine rest times show the real value instead of always "1:30" or "2:00".
- Export and Import buttons show the right icons.

See [CHANGELOG.md](CHANGELOG.md) for the full list.

---

## Tech Stack

```
Frontend Framework  →  React 18 + TypeScript
Build Tool          →  Vite 6
Styling             →  TailwindCSS 3 (themes via CSS variables)
State Management    →  Zustand 5 (persisted in localStorage)
Charts              →  Recharts
Icons               →  Lucide React
```

---

## Quick Start

```bash
npm install          # install dependencies
npm run dev          # development server
npm run build        # production build
npm run i18n:check   # check that every UI text has a Spanish translation
npm run power:check  # self-check of the power level formula
```

---

## Project Structure

```
public/
├── favicon.svg              # Browser tab icon
├── icons/                   # App icons (PNG for Android/iOS, SVG source)
└── manifest.json            # PWA manifest
scripts/
└── check-i18n.mjs           # Finds UI texts missing from es_ES.csv
src/
├── app/                     # App shell: header, theme switch, bottom nav
├── features/
│   ├── training/            # Train: today's routines, workout runner, gym payments
│   ├── routines/            # Routine & superset CRUD
│   ├── power/               # Power level: formula (power.ts) and screen
│   └── stats/               # Stats: monthly calendar, payments, charts, backup
├── i18n/
│   ├── index.ts             # t() and active language/locale
│   ├── parseCsv.ts          # Translation CSV parser
│   └── es_ES.csv            # Spanish translations
├── shared/
│   ├── components/          # PillButton, CountUp (animated numbers)
│   ├── types/               # TypeScript interfaces and constants
│   └── utils/
│       ├── format.ts        # Dates, money, time, ids
│       └── storage.ts       # localStorage adapter and automatic backups
└── store/                   # Zustand global store
```

---

## Translations

UI texts are written in English and wrapped in `t()`:

```tsx
t('Set %1 of %2', 2, 4) // → "Serie 2 de 4" in Spanish
```

To add or change a text, add a row to `src/i18n/es_ES.csv` (format: `"English text","Spanish text"`) and run `npm run i18n:check`.

---

## Workflow

```
Routines  →  Train (runner + payments)  →  Power (level + rank)
   ↑                                            ↓
   │                     Stats (calendar, payments, charts)
   │                                            ↓
   └─────────── Export / Import (backup) ───────┘
```

---

## Test identifiers

Key `data-testid` values:

- Navigation: `bottom-nav`, `tab-training`, `tab-routines`, `tab-power`, `tab-stats`, `theme-toggle`
- Power: `power-title`, `power-reading`, `power-value`, `power-rank`, `power-last`
- Train: `training-title`, `day-workouts-list`, `add-routine-btn`, `gym-payment-btn`, `payment-modal`, `payment-date-input`, `payment-amount-input`, `save-payment-btn`
- Workout runner: `current-exercise-card`, `weight-input`, `repeat-weight-btn`, `bodyweight-btn`, `reps-input`, `complete-set-btn`, `rest-timer`
- Routines: `routines-title`, `new-routine-btn`, `routine-card-{id}`, `routine-name-input`, `save-routine-btn`, `add-superset-btn`
- Stats: `stats-title`, `month-calendar`, `month-day-{date}`, `prev-month-btn`, `next-month-btn`, `month-day-detail`, `payments-list`, `fees-chart`, `power-chart`, `exercise-select`, `weight-chart`, `failure-chart`, `export-btn`, `import-btn`

---

## License

MIT © 2026
