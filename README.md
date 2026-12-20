# Fitness & Workout Planner

A simple web application for **SW 302: User Interface Development (Fall 2026)** built with **React**, **Vite**, **Tailwind CSS** (installed locally, no CDN), **React Router**, **Recharts**, and a **JSON Server** mock REST API.

Users can browse exercises, build custom workout routines, track active workouts with a live timer, and view progress charts on the dashboard.

---

## Bonus Features Implemented

| Bonus Track | Implemented By | File Paths | How to Test (TA Steps) |
| :--- | :--- | :--- | :--- |
| **Track 2: Custom Hooks & URL State** | Omar Abdelkerem | `frontend-react/src/hooks/useDebounce.js`<br>`frontend-react/src/hooks/useLocalStorage.js`<br>`frontend-react/src/pages/ExerciseLibrary.jsx`<br>`frontend-react/src/pages/ActiveWorkout.jsx` | 1. Open `/exercises`, type in the search box, pick a category/difficulty/sort.<br>2. Watch the URL update (e.g. `/exercises?q=press&category=Chest`).<br>3. Refresh the page — all filters and search stay intact.<br>4. Switch a routine in `/workout` and refresh — `useLocalStorage` preserves the active routine. |
| **Track 3 (Part 1): Drag-and-Drop & Optimistic UI** | Omar Abdelkerem | `frontend-react/src/components/SortableExerciseItem.jsx`<br>`frontend-react/src/components/Toast.jsx`<br>`frontend-react/src/pages/RoutineBuilder.jsx`<br>`frontend-react/src/pages/ExerciseLibrary.jsx` | 1. Open `/routines` and drag any exercise using the `⠿` handle (or focus it and press `Space` + Arrow keys) to reorder.<br>2. Add, edit, or delete an item in `/exercises` or `/routines` — UI updates immediately.<br>3. Stop the `backend/` server and try adding/editing/deleting an item — UI updates immediately, then automatically rolls back with an error toast. |
| **Track 1: Performance Optimization** | Abdulrahman | `frontend-react/src/App.jsx`<br>`frontend-react/src/components/StatCard.jsx`<br>`frontend-react/src/pages/Dashboard.jsx`<br>`docs/bonus_performance.pdf` | 1. Run `npm run build` in `frontend-react/` and inspect separate route chunks in `dist/assets/` (e.g. `Dashboard-*.js`, `Profile-*.js`).<br>2. Open DevTools (`Network` → `JS`) and navigate between routes to confirm lazy chunk loading.<br>3. See `docs/bonus_performance.pdf` for chunk sizes and memoization breakdown (`React.memo`, `useMemo`, `useCallback`). |
| **Track 3 (Part 2): ThemeContext & Keyboard Shortcuts** | Abdulrahman | `frontend-react/src/context/ThemeContext.jsx`<br>`frontend-react/src/components/QuickSearchModal.jsx`<br>`frontend-react/src/components/Navbar.jsx`<br>`frontend-react/src/App.jsx` | 1. Toggle Light/Dark mode in the navbar and refresh — theme persists via `ThemeContext` + `localStorage`.<br>2. Press `Ctrl + K` (or `Cmd + K` on Mac) from any main page to open Quick Search.<br>3. Search pages/exercises/workouts, navigate with Arrow keys + `Enter`, and press `Esc` to close. |
| **Track 4: Testing & CI/CD** | Marwan *(in progress)* | — | — |

---

## Team Members
- **Abdulrahman** — Landing, Dashboard (Recharts), Profile, Navbar & Footer
- **Marwan** — Vite + Tailwind Setup, Login, Register, Exercise Details
- **Omar Abdelkerem** — Mock API Setup (`backend/`), API Services (`src/services/`), Exercise Library, Routine Builder, Active Workout Tracker, Accessibility & Documentation

---

## Project Folder Structure

```text
Workout-planner/
├── backend/                  # Mock REST API (json-server + db.json)
│   ├── db.json               # Mock database (exercises, routines, workouts, users)
│   └── package.json
├── frontend-react/           # Main React + Vite + Tailwind application (Phase 3 & 4)
│   └── src/
│       ├── components/       # Navbar, Footer, StatCard, ExerciseCard, RoutineCard, RestTimer, LoadingSpinner, ConfirmModal, Toast, SortableExerciseItem
│       ├── hooks/            # Custom hooks (useDebounce.js, useLocalStorage.js)
│       ├── pages/            # Landing, Dashboard, ExerciseLibrary, ExerciseDetails, RoutineBuilder, ActiveWorkout, Profile, Login, Register, NotFound
│       ├── services/         # Fetch API functions (api.js, exerciseService.js, routineService.js, workoutService.js, userService.js)
│       ├── data/             # Initial mock JSON data
│       ├── App.jsx           # Routes and dark mode
│       └── main.jsx          # App entry point
├── frontend/                 # Phase 2 static HTML + local Tailwind prototype
├── docs/                     # Wireframes, Figma links, design summary, and accessibility reports
└── README.md
```

---

## How to Run the Project

You need **two terminals**: one for the Mock API backend and one for the React frontend.

### 1. Start the Mock API Server (`backend/`)
```bash
cd backend
npm install
npm start
```
The mock REST API will run at: **http://localhost:3001**

### 2. Start the React App (`frontend-react/`)
Open a second terminal:
```bash
cd frontend-react
npm install
npm run dev
```
The React app will run at: **http://localhost:5173**

### Demo Login Credentials (from `backend/db.json`)
- **Email:** `demo@fitness.com`
- **Password:** `password123`

---

## Mock API Endpoints (`http://localhost:3001`)

| Resource | Endpoints | Used For |
| :--- | :--- | :--- |
| **Exercises** | `GET /exercises`, `GET /exercises/:id`, `POST /exercises`, `PUT /exercises/:id`, `DELETE /exercises/:id` | Exercise Library & Exercise Details |
| **Routines** | `GET /routines`, `GET /routines/:id`, `POST /routines`, `PUT /routines/:id`, `DELETE /routines/:id` | Routine Builder & Active Workout |
| **Workouts** | `GET /workouts`, `POST /workouts`, `DELETE /workouts/:id` | Active Workout completion, Dashboard & Profile |
| **Users** | `GET /users`, `POST /users`, `PATCH /users/:id` | Login, Register & Profile |

All API calls live inside `frontend-react/src/services/` using `fetch()` with `async/await` and `response.ok` error checking:
- `api.js` — Base URL (`http://localhost:3001`) and shared `apiRequest()` helper
- `exerciseService.js` — `getExercises`, `getExerciseById`, `createExercise`, `updateExercise`, `deleteExercise`
- `routineService.js` — `getRoutines`, `getRoutineById`, `createRoutine`, `updateRoutine`, `deleteRoutine`
- `workoutService.js` — `getWorkouts`, `createWorkout`, `deleteWorkout`
- `userService.js` — `getUsers`, `loginUser`, `registerUser`, `updateUser`

---

## Pages & Features

| Route | Page | What It Does |
| :--- | :--- | :--- |
| `/` | `Landing.jsx` | Home page with hero banner and feature overview |
| `/dashboard` | `Dashboard.jsx` | Summary cards and Recharts Bar & Pie charts |
| `/exercises` | `ExerciseLibrary.jsx` | Fetch exercises from API, search, filter (muscle, equipment, difficulty), sort, add, edit, and delete with confirmation modal |
| `/exercises/:id` | `ExerciseDetails.jsx` | Single exercise instructions, safety tips, and "Add to Custom Routine" modal |
| `/routines` | `RoutineBuilder.jsx` | Create, edit, reorder, and delete custom workout routines via API with validation, loading spinner, error retry, and confirmation modal |
| `/workout` | `ActiveWorkout.jsx` | Live workout stopwatch, rest timer, interactive set tables, live volume & calories, and Finish Workout (`POST /workouts`) |
| `/profile` | `Profile.jsx` | Editable athlete stats, BMI calculator, workout history, and CSV export |
| `/login`, `/register` | `Login.jsx`, `Register.jsx` | Controlled auth forms with client-side validation |
| `*` | `NotFound.jsx` | Fallback 404 page |

---

## Phase 2 Static Prototype & Docs
- **Figma Links**: [docs/figma-link.md](docs/figma-link.md)
- **Design Summary**: [docs/design-summary.md](docs/design-summary.md)
- **Accessibility Audit Report**: [docs/a11y-report.md](docs/a11y-report.md)
- **Wireframes**: [docs/wireframes/routine-builder-wireframes.png](docs/wireframes/routine-builder-wireframes.png) and [docs/wireframes/active-workout-wireframes.png](docs/wireframes/active-workout-wireframes.png)
