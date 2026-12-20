# Performance: before and after

This file is the "Proof of Impact" for bonus item 1. The code-level optimizations are implemented, but **the before/after measurements and screenshots have not been collected yet**. Do not present this document as measured performance evidence until your team completes the steps below on the same computer and browser.
Save screenshots in `docs/screenshots/` and link them here.

## What was changed

| Area | Before (Phase 4) | After |
|---|---|---|
| Page loading | All pages imported at the top of `App.jsx`, so they all ended up in one JavaScript file | Each page is a lazy chunk (`React.lazy` + `<Suspense>`) |
| Dashboard numbers | Recomputed on every render of the page | `useMemo` around `computeDashboardStats` |
| Routine cards | Rendered inline, every card re-rendered whenever the page did | `React.memo` `WorkoutCard` + `useCallback` handlers |
| Exercise grid | Same: inline cards, new handlers on every keystroke | `React.memo` `ExerciseCard` + `useCallback` handlers |
| Dashboard charts | Part of the page | Separate memoized components, only re-render when chart data changes |

## 1. Bundle size

Take the "before" numbers from the original Phase 4 project (the zip you already have, or an older git commit) and the "after" numbers from this version.

```
cd frontend/react-app
npm install
npm run build
```

Vite prints every output file with its size. Copy the lines into the table.

| | Before | After |
|---|---|---|
| Number of JS files | | |
| Main `index-*.js` (raw / gzip) | | |
| JS downloaded on the landing page | | |
| `Dashboard-*.js` | n/a | |
| `Exercises-*.js` | n/a | |

Also compare in DevTools, Network tab, filter "JS", "Disable cache" on, hard reload `/`. Note the "transferred" total at the bottom.

## 2. React DevTools Profiler (render counts)

Install the "React Developer Tools" browser extension, run `npm run dev` (the Profiler works best in dev mode) and the mock API.

**Scenario A: Dashboard with several routines.** Create 5+ routines (Add Workout), then open the Dashboard.
1. Profiler tab, click record.
2. Click "+ Log Session" on **one** routine.
3. Stop recording and open the commit.

| | Before | After |
|---|---|---|
| Components that rendered in the commit | | |
| Routine cards that re-rendered | all of them | only the one that changed |
| Commit render time (ms) | | |

**Scenario B: Typing in the Exercises search box.**
1. Record, type "squat" quickly, stop.

| | Before | After |
|---|---|---|
| Exercise cards re-rendered per keystroke | | |
| Total render time (ms) | | |

Tip: in the Profiler settings tick "Highlight updates when components render". Components that re-render flash a coloured border. This is an easy screenshot: before, every card flashes, after, only the changed one does.

## 3. Lighthouse (optional)

Run `npm run build && npm run preview`, open the preview URL in Chrome, DevTools, Lighthouse, Performance, mobile.

| | Before | After |
|---|---|---|
| Performance score | | |
| Total Blocking Time | | |
| Largest Contentful Paint | | |
| Unused JavaScript (opportunity) | | |

## How to get the "before" version

Keep the original Phase 4 zip. Unzip it into another folder and run the same steps there. If your team already has a commit from before the bonus work, `git worktree add ../before <commit>` gives you a second copy without touching your current one.
