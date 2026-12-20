# Bonus Features

Where each bonus item from the course document lives in the code, how it works, and how to check it by hand.
Paths are inside `frontend/react-app/`.

## 1. React Performance Optimization & Code Splitting

| Requirement | Where | How it works |
|---|---|---|
| Route-based code splitting | `src/App.jsx` | Every page is loaded with `React.lazy(() => import('./pages/...'))`. Vite turns each one into its own JS file that is only downloaded when the page is opened. |
| Custom fallback loaders | `src/components/PageLoader.jsx`, `src/components/AppLayout.jsx` | `<Suspense fallback={<PageLoader />}>` shows a skeleton while a chunk downloads. The one in `AppLayout` wraps only the `<Outlet />`, so the sidebar stays visible. |
| `useMemo` | `src/pages/Dashboard.jsx`, `src/utils/dashboardStats.js` | The chart and card numbers (loops over every workout and exercise) are computed by `computeDashboardStats` inside `useMemo`, so they only run when `workouts` or the weekly goal change. |
| `useCallback` | `Dashboard.jsx`, `Exercises.jsx`, `src/hooks/useWorkouts.js` | Handlers passed to child components keep the same identity between renders. |
| `React.memo` | `src/components/WorkoutCard.jsx`, `src/components/ExerciseCard.jsx`, the two charts in `Dashboard.jsx` | A card only re-renders when its own props change. This only works because the handlers above are stable. |
| Proof of impact | `docs/Performance.md` | Measurement steps and result tables (fill in with your own numbers and screenshots). |

Check by hand: open DevTools, Network tab, filter JS, reload `/` and then open Exercises. A new `Exercises-*.js` file loads only at that moment.

## 2. Custom Hooks & URL-Synchronized State

Hooks live in `src/hooks/`:

| Hook | Purpose | Used in |
|---|---|---|
| `useDebounce(value, delay)` | Delays a value until typing stops | `Exercises.jsx` search box |
| `useLocalStorage(key, initial)` | `useState` that is saved in localStorage and synced between tabs | `App.jsx` (session, preferences), `ThemeContext.jsx` (theme) |
| `useFetch(fetcher, deps, { retries })` | Loading/error/data state, **aborts** the old request when deps change, **retries** failed requests, `retry()` for a button | `Exercises`, `ExerciseDetail`, `History`, `useWorkouts` |
| `useKeyboardShortcut(key, handler, opts)` | Global keyboard shortcut | `AppLayout.jsx` (Ctrl/Cmd + K) |
| `useWorkouts()` | All workout data + optimistic CRUD | `App.jsx` |

`useFetch` passes an `AbortSignal` to `fetch` through `src/api/client.js`, so a cancelled request is really cancelled.

**URL search parameters** (`Exercises.jsx`, `useSearchParams`): the search text, muscle, equipment, difficulty and page are stored in the URL, for example
`/exercises?q=squat&muscle=Legs&difficulty=Advanced&page=2`. The URL is the single source of truth, so a filtered view can be bookmarked, survives a refresh and works with the browser back button. Default values (`All`, page 1, empty search) are left out of the URL.

This needed React Router, so the old `activePage` state switching in `App.jsx` was replaced by real routes:
`/`, `/login`, `/signup`, `/dashboard`, `/exercises`, `/exercises/:id`, `/add-workout`, `/add-workout/:id`, `/log/:id`, `/history`, `/settings`.

## 3. Rich Interactive UX

**Drag and drop (`@dnd-kit`)**: `src/pages/AddWorkout.jsx` + `src/components/SortableExercise.jsx`. Exercises in the routine builder can be reordered by dragging the ⠿ handle (mouse or touch). Keyboard works too: focus the handle, Space to pick up, arrow keys to move, Space to drop, Esc to cancel. `@dnd-kit` also announces the moves to screen readers.

**Optimistic UI with rollback**: `src/hooks/useWorkouts.js` and `History.jsx`.
1. The screen changes immediately (a new routine appears with a "Saving..." label, a deleted one disappears).
2. The request is sent to the API.
3. If it fails, the old state is restored and an error toast appears (`src/context/ToastContext.jsx`).

To see it: start the app, stop the mock API, then add, edit, delete or log a workout. The change shows for a moment and is then undone with a toast.

**Theme engine**: `src/context/ThemeContext.jsx` (Context + `useLocalStorage`). First visit follows the operating system theme. The choice is saved and restored on reload. `src/index.css` adds `@custom-variant dark` so Tailwind's `dark:` utilities follow the `dark` class on `<html>`.

**Keyboard shortcuts**: `Ctrl/Cmd + K` opens the quick search / command palette (`src/components/CommandPalette.jsx`): type to search exercises (it opens `/exercises?q=...`), or jump to a page, or switch theme. Arrow keys + Enter, `Esc` closes. `Modal.jsx` also moves focus into the dialog and restores it on close.

## 4. Automated Tests & CI/CD

| Requirement | Where |
|---|---|
| 4+ component/hook tests | `frontend/react-app/tests/` (10 files, see `tests/README.md`) |
| Form validation | `Login.test.jsx`, `AddWorkout.test.jsx` |
| Conditional rendering | `WorkoutCard.test.jsx`, `AddWorkout.test.jsx`, `Exercises.test.jsx` |
| User interactions | all component tests use `@testing-library/user-event` |
| Mocked API states | `Login.test.jsx`, `Exercises.test.jsx`, `useWorkouts.test.jsx` (`vi.mock` on the `src/api/*` modules) |
| GitHub Actions | `.github/workflows/ci.yml` runs `npm ci`, `npm run build`, `npm test` on every push and pull request |
| Live hosting | See `deployment/README.md` (frontend on Vercel or Netlify, mock API on Render) |
