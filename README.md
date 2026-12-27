# Footing

Food and movement, one calm day. Footing replaces two older apps, Moved (workouts) and Steady (food), with one local-first PWA.

**Log what you ate, log what you moved, see your day, close the app.** No account, no streaks, data stays on the device.

## Project structure

```text
/
├── index.html            landing page
├── privacy.html          plain-language privacy page
├── app/index.html        the app (served at /app)
├── app/scripts/          config.js (editable settings), store.js (saved data), targets.js (daily target math), app.js (screens)
├── app/data/foods.js     common foods and the fast food guide (from Steady)
├── app/styles/           tokens.css (Sunrise day look, After Hours night look, fonts), app.css
├── assets/icons/         favicon, app icons, maskable icons
├── manifest.json         install support
├── sw.js                 offline cache (bump CACHE on each release)
├── _redirects            /app and /privacy routes
└── _headers              caching rules
```

No build step: plain HTML, CSS and JavaScript. Netlify publishes the repo root as is.

## Deploy on Netlify

1. Netlify → Add new site → Import an existing project → GitHub → `footing`.
2. Branch `main`, build command empty, publish directory `.` (a single dot).
3. Deploy. Every merge to `main` deploys again.

## Build stages

1. Shell: install, icons, colors and fonts, four-tab nav, settings, About (plus the Sunrise and After Hours looks)
2. Food: targets from your stats, food list, fast food guide, number entry, Recent and My Foods, water (from Steady). Done in 0.2.0
3. Workouts: active workout, exercise library, templates, rest timer, session recovery (from Moved)
4. Today: the two rails and the timeline
5. Plan: the 7-day plan, copy a week, planned rows on Today
6. Week and Library
7. Your data: backups, plus import from Moved and Steady
8. Launch check

Version 2: training-day protein targets and a refuel card after workouts, recipes.

## Principles

- No streaks, no guilt, no badges. A missed day is a blank square.
- Fast logging first; everything else is a glance.
- Local-first: works offline, one backup file holds everything.

Made by Nobody Creative.
