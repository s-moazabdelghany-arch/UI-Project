# Deployment Notes

## Local setup

1. `cd backend && npm install && npm start` (API on port 3001)
2. `cd frontend/react-app && npm install && npm run dev` (app on port 5173)

## Environment variable

The app reads the API address from `VITE_API_URL`. Copy `frontend/react-app/.env.example` to `.env` and change it if the API runs somewhere else. The default is `http://localhost:3001`.

## Production build

```
cd frontend/react-app
npm run build
npm run preview
```

The build output is in `frontend/react-app/dist`. The mock API must be running (or hosted) and `VITE_API_URL` must point to it **before** you build, because Vite writes the value into the JavaScript at build time.

---

## Live deployment (bonus item 4)

A public website cannot call `http://localhost:3001`, so there are **two** things to host:
the React app (static files) and the mock API (JSON Server). Both have free plans.

### Before deployment: install and verify dependencies

All application, routing, drag-and-drop, and test dependencies are declared in
`frontend/react-app/package.json`. From that folder run:

```
npm install
npm test
npm run build
```

`npm install` also refreshes `package-lock.json`. Commit the updated manifest and lockfile
together. The GitHub Actions workflow uses `npm install` so it can reconcile the lockfile
on the first run; after the refreshed lockfile is committed, you may switch CI back to
`npm ci` for stricter reproducibility.

### Step 1: Host the mock API on Render

1. Push the repository to GitHub.
2. On https://render.com create a **New > Web Service** and pick your repository.
3. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm run start:prod`
   - Instance type: Free
4. After the deploy finishes you get a URL like `https://fittrack-mock-api.onrender.com`. Open `/exercises` on it to check it returns JSON.

`deployment/render.yaml` has the same settings if you prefer a Blueprint (copy it to the repository root).

Notes: the free plan goes to sleep after a while (the first request can take ~30 s), and the file system is reset on restart, so new workouts and users are lost then. `npm run start:prod` re-creates `db.json` from `db.seed.json` when that happens. That is fine for a course demo. Log in with `demo@fittracker.app` / `demo123`.

### Step 2: Host the React app on Vercel

1. On https://vercel.com click **Add New > Project** and import the same repository.
2. Settings:
   - Root Directory: `frontend/react-app`
   - Framework preset: Vite (build `npm run build`, output `dist`)
   - Environment Variable: `VITE_API_URL` = the Render URL from step 1 (no trailing slash)
3. Deploy. The file `frontend/react-app/vercel.json` makes every route (`/dashboard`, `/exercises/3`, ...) serve `index.html`, otherwise a page refresh would show a 404.

**Netlify instead?** New site from Git, Base directory `frontend/react-app`, build command `npm run build`, publish directory `dist`, same `VITE_API_URL` variable. `netlify.toml` already contains the redirect rule.

GitHub Pages is not recommended here: the app uses browser-history routes, which need extra setup on Pages.

Put the final URL in the root `README.md` ("Live demo").

### Step 3: CI (GitHub Actions)

`.github/workflows/ci.yml` is already in the repository. It must be at the **root of the GitHub repository**. If your
repo root is the folder that contains `frontend/`, `backend/` and `docs/`, you do not need to move anything.

On every push and pull request it installs dependencies, then runs `npm run build` and `npm test` inside `frontend/react-app`.
Check the result in the repository's **Actions** tab, and add a screenshot of a green run to `docs/` as evidence.
Vercel and Netlify also redeploy automatically on every push to the main branch.
