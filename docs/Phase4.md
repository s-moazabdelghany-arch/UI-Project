# Phase 4 – Advanced Frontend Features & Data Integration

## Data flow

```
React page  ->  src/api/*.js  ->  fetch  ->  JSON Server (backend/db.json)
```

| File | What it does |
|---|---|
| `src/api/client.js` | One `request()` helper. Turns network and HTTP errors into readable messages. |
| `src/api/exercisesApi.js` | Exercise list (search, filters, pagination) and one exercise by id. |
| `src/api/workoutsApi.js` | Workout CRUD and history. |
| `src/api/authApi.js` | Find a user by email, create a user. |
| `src/hooks/useLocalStorage.js` | Saves the login session, preferences and theme in localStorage (replaced the old `storage.js`). |

## Rubric checklist

| Requirement | Where |
|---|---|
| Mock API integration | `backend/` (JSON Server, port 3001) |
| Fetching and rendering | `Exercises.jsx`, `ExerciseDetail.jsx`, `Dashboard.jsx`, `History.jsx` |
| CRUD | `AddWorkout.jsx` (create, edit), `Dashboard.jsx` (delete, log), `History.jsx` (delete) |
| Loading states | `components/Loader.jsx` |
| Error handling | `components/ErrorMessage.jsx` (with Retry), error messages in forms |

## Bonus features

Dark mode (`index.css` + `App.jsx`), collapsible menu (`Sidebar.jsx`), Add to Routine modal (`Modal.jsx`, `Exercises.jsx`), workout logger with rest timer (`Logger.jsx`), CSV / JSON export (`History.jsx`), saved login session (`useLocalStorage.js`).

## Known limits

- Passwords are plain text in `db.json`. This is a mock API for a course project only.
- All users share the same workouts (no per-user data).
- The exercise video is a YouTube search link unless an exercise has a `video` embed URL in `db.json`.
