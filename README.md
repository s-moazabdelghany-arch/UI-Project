Project Members:

1- Mohamed Ahmed Ezzat - 202401317
2- Moazz Ibrahim - 202401828
3- Ahmed Adel - 202402177
4- Adham Amr - 202401830

Project Overview:

FitTrack is a frontend web application designed to help users track workout routines, log completed exercises, and analyze their physical activity metrics over time. The system features a modern, responsive user interface built with HTML5, Tailwind CSS, and React, alongside dynamic data handling to simulate a real-world athletic platform.

## How to Run

Requirements: Node.js 22 LTS (or a compatible newer release) and npm.

Open two terminals from the project root.

**1. Start the mock API**

```bash
cd backend
npm install
npm start
```

The API runs at `http://localhost:3001`. To restore the sample database, run `npm run reset` from the `backend` folder.

**2. Install and start the React application**

```bash
cd frontend/react-app
npm install
npm run dev
```

`npm install` installs the complete dependency set declared in `package.json` (including routing, drag-and-drop, and test packages) and refreshes `package-lock.json`. No extra manual package-install commands are required.

Open the Vite URL (usually `http://localhost:5173`).

**3. Verify the production build and tests**

From `frontend/react-app`:

```bash
npm run build
npm test
npm run lint
```

Demo login: `demo@fittracker.app` / `demo123`.

## Features Added in Phase 4

- Data from a mock REST API: exercises, workouts, history and users
- Exercise search (debounced), filters (muscle, equipment, difficulty) and pagination
- Full CRUD for workouts (create, edit, delete, log a session)
- Active workout logger with set checkboxes and a rest timer
- Workout history with CSV / JSON export
- Loading and error states with a Retry button on every page that fetches data
- Bonus: dark mode, collapsible mobile menu, "Add to Routine" modal, saved login session

## Bonus Features

- Performance: route-based code splitting (`React.lazy` + `Suspense`), `useMemo`, `useCallback`, `React.memo`
- Custom hooks in `src/hooks/` and search / filters / page stored in the URL (`useSearchParams`)
- Drag-and-drop routine builder (`@dnd-kit`), optimistic UI with rollback + error toasts, persistent light/dark theme, Ctrl/Cmd + K quick search
- Vitest + React Testing Library tests and a GitHub Actions CI workflow (`.github/workflows/ci.yml`)

Live demo: Not deployed. See [deployment/README.md](deployment/README.md) for deployment instructions.

## Documents

- [Bonus features](docs/Bonus-Features.md)
- [Performance before / after](docs/Performance.md)

- [Phase 4 notes](docs/Phase4.md)
- [Automated tests](tests/README.md)
- [Manual test plan](tests/manual-test-plan.md)
- [Deployment notes](deployment/README.md)
- [Wireframes](docs/Wireframes/FitTracker.pdf) and [Mockups](docs/Mockups/FitTracker.pdf)


## Submission checklist

See [docs/FINAL-SUBMISSION-CHECKLIST.md](docs/FINAL-SUBMISSION-CHECKLIST.md) for the remaining local verification and submission steps.
