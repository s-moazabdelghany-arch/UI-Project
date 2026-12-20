# Tests

## Automated tests (bonus item 4)

The automated tests are inside the frontend project, next to the code they test, so they can use its
`node_modules` (Vitest + React Testing Library):

`frontend/react-app/tests/`

```
cd frontend/react-app
npm install
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event   # once
npm test          # runs every test once (this is what GitHub Actions runs)
npm run test:watch
```

| File | What it covers |
|---|---|
| `Login.test.jsx` | form validation, wrong password, success, API down (mocked API) |
| `AddWorkout.test.jsx` | form validation, optimistic save, edit mode, loading / not-found states, drag handles |
| `Exercises.test.jsx` | loading, empty and error states with Retry, URL-synced search / filters / pagination |
| `WorkoutCard.test.jsx` | conditional rendering, "Saving..." disabled state, action callbacks |
| `CommandPalette.test.jsx` | quick search modal, keyboard navigation, Ctrl/Cmd + K shortcut |
| `ThemeContext.test.jsx` | light / dark toggle, saved in localStorage |
| `useWorkouts.test.jsx` | optimistic create / edit / delete / log with rollback and error toast |
| `useFetch.test.js` | loading, error, `retry()`, automatic retries, abort on dependency change |
| `useDebounce.test.js` | debounce timing |
| `useLocalStorage.test.js` | read, write, invalid JSON, sync between tabs |

The tests run in CI on every push: `.github/workflows/ci.yml`.

## Manual tests

[manual-test-plan.md](manual-test-plan.md) (Phase 4 plus the bonus features).
