# Final Submission Checklist

## Fixed in this project copy
- Declared the React Router, dnd-kit, Vitest, jsdom, and Testing Library packages used by the source code and tests.
- Removed the README instructions that required installing application packages one by one.
- Updated CI to use `npm install` while the lockfile is refreshed.
- Updated deployment instructions to match the dependency setup.
- Clearly marked performance measurements as not yet collected; no measurements were invented.

## Required before uploading
1. Open a terminal in `frontend/react-app` and run `npm install`. This environment could not reach the npm registry, so the updated `package-lock.json` could not be generated here.
2. Run `npm test`, `npm run build`, and `npm run lint`. Fix any errors they report.
3. Confirm the backend separately: from `backend`, run `npm install`, then `npm start`; check `http://localhost:3001/exercises`.
4. Run the frontend while the backend is running and manually test signup/login, dashboard charts, exercise search/filter/detail, workout create/edit/delete, workout logging, history/export, settings, dark mode, and mobile layout.
5. Push the updated files to the team's GitHub repository and confirm the Actions workflow is green.
6. Verify that all team members' meaningful commits are present in GitHub. A ZIP archive cannot prove commit history.
7. If the instructor expects a live deployment, deploy the backend and frontend using `deployment/README.md`, then replace the "Not deployed" note in the root README with the real URL.

## Optional bonus evidence still outstanding
- `docs/Performance.md` contains the measurement procedure, but no before/after bundle, profiler, or Lighthouse measurements/screenshots have been collected. Complete these only if you want to claim measured performance improvement.
- No public deployment URL is included yet. Deployment is not a Phase 3/4 rubric requirement in the supplied course PDF, but may be useful for the final demo.

## Important limitation
The source PDF describes Phase 5 as requiring a 5–7 page project report and a presentation/demo. Those deliverables are not included in this code ZIP. Add them if this archive is intended to be the complete final-course submission.
