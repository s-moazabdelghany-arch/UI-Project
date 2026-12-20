# Manual Test Plan – Phase 4

Start the API (`backend`) and the app (`frontend/react-app`) first. Run `npm run reset` in `backend` for a clean start.

| # | Test | Steps | Expected result |
|---|---|---|---|
| 1 | Login (wrong password) | Login with `demo@fittracker.app` and a wrong password | "Incorrect email or password." |
| 2 | Login | Use `demo@fittracker.app` / `demo123` | Dashboard opens with "Upper Body Push" |
| 3 | Session | Refresh the page | Still logged in, no landing page |
| 4 | Sign up | Create a new account | Dashboard opens. Same email again shows "already exists" |
| 5 | Search | Type "squat" in Exercises | After a short delay, only squat results show |
| 6 | Filters | Equipment = Barbell, Difficulty = Advanced | Only matching exercises show |
| 7 | Pagination | Clear filters, click Next | "Page 2 of 2" and different exercises |
| 8 | Add to routine | Click "+ Add to Routine", fill the modal | Name appears in the "Added to routine queue" box |
| 9 | Details | Click Details | Image, video link, steps and safety tips load |
| 10 | Create workout | Add Workout, enter a name, Save | Success message, workout on Dashboard |
| 11 | Edit workout | Dashboard, Edit, change the name, Update | Dashboard shows the new name |
| 12 | Delete workout | Dashboard, Delete, confirm | Workout disappears (and stays gone after refresh) |
| 13 | Logger | Start Workout, tick a set | Rest timer starts counting down |
| 14 | Finish | Finish Workout | History page shows a new row |
| 15 | Export | History, Export CSV and Export JSON | Two files download with the history data |
| 16 | Dark mode | Click Dark Mode, refresh | Dark theme stays on |
| 17 | Mobile menu | Narrow the window below 768px | Menu button shows and hides the links |
| 18 | API down | Stop the API, open Exercises | Error message with Retry. After restarting the API, Retry loads the data |
| 19 | URL filters | Exercises, choose Muscle = Legs, type "squat", go to page 2 if there is one | The address bar shows `?q=squat&muscle=Legs...` |
| 20 | URL survives refresh | Press F5 on the filtered Exercises page | Same search, filters and page are still active |
| 21 | Back button | Change a filter, press the browser Back button | Previous filter comes back and the list follows |
| 22 | Code splitting | DevTools, Network, JS filter, reload `/`, then open Exercises | A separate `Exercises-*.js` file loads only when the page opens |
| 23 | Drag and drop | Add Workout, drag the ⠿ handle of an exercise above another | Order changes and the numbers (1., 2.) update |
| 24 | Keyboard reorder | Tab to a ⠿ handle, press Space, ArrowUp, Space | Exercise moves up one place |
| 25 | Optimistic create | Stop the API, save a new workout | It shows on the Dashboard as "Saving...", then disappears with an error toast |
| 26 | Optimistic delete | Stop the API, delete a workout | It disappears, then comes back with an error toast |
| 27 | Quick search | Press Ctrl+K (Cmd+K on Mac), type "bench", press Enter | Exercises page opens with `?q=bench`. Esc closes the modal without navigating |
| 28 | Theme | Click Dark Mode, reload the page, then press Ctrl+K and choose "Switch to light mode" | Dark theme survives the reload. The command switches it back |
