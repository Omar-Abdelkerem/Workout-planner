# Fitness & Workout Planner

A collaborative web application for **SW 302: User Interface Development (Fall 2026)** built with **React**, **Vite**, **Tailwind CSS** (installed locally, no CDN), **React Router**, **Recharts**, and a **JSON Server** mock REST API.

Users can browse exercises, build custom workout routines, track active workouts with a live timer, and view progress charts on the dashboard.

- **Live Demo (Vercel):** https://frontend-react-six-xi.vercel.app
- **Demo Login:** `demo@workout.com` / `Demo1234` (auth service) or `demo@fitness.com` / `password123` (`backend/db.json`)
- **Deployment Details:** [`deployment/README.md`](deployment/README.md)

---

## Bonus Features Implemented

| Bonus Track | Implemented By | File Paths | How to Test (TA Steps) |
| :--- | :--- | :--- | :--- |
| **Track 1: Performance & Code Splitting** | Abdulrahman | `frontend-react/src/App.jsx`<br>`frontend-react/src/components/StatCard.jsx`<br>`frontend-react/src/pages/Dashboard.jsx`<br>`docs/bonus_performance.pdf` | 1. Run `npm run build` in `frontend-react/` and inspect separate route chunks in `dist/assets/`.<br>2. Open DevTools (`Network` → `JS`) and navigate between routes to confirm lazy chunk loading.<br>3. See `docs/bonus_performance.pdf` for chunk sizes and memoization breakdown (`React.memo`, `useMemo`, `useCallback`). |
| **Track 2: Custom Hooks & URL State** | Omar Abdelkerem | `frontend-react/src/hooks/useDebounce.js`<br>`frontend-react/src/hooks/useLocalStorage.js`<br>`frontend-react/src/pages/ExerciseLibrary.jsx`<br>`frontend-react/src/pages/ActiveWorkout.jsx` | 1. Open `/exercises`, type in the search box, pick a category/difficulty/sort.<br>2. Watch the URL update (e.g. `/exercises?q=press&category=Chest`).<br>3. Refresh the page — all filters and search stay intact.<br>4. Switch a routine in `/workout` and refresh — `useLocalStorage` preserves the active routine. |
| **Track 3 (Part 1): Drag-and-Drop & Optimistic UI** | Omar Abdelkerem | `frontend-react/src/components/SortableExerciseItem.jsx`<br>`frontend-react/src/components/Toast.jsx`<br>`frontend-react/src/pages/RoutineBuilder.jsx`<br>`frontend-react/src/pages/ExerciseLibrary.jsx` | 1. Open `/routines` and drag any exercise using the `⠿` handle (or focus it and press `Space` + Arrow keys) to reorder.<br>2. Add, edit, or delete an item in `/exercises` or `/routines` — UI updates immediately.<br>3. Stop the `backend/` server and try adding/editing/deleting an item — UI updates immediately, then automatically rolls back with an error toast. |
| **Track 3 (Part 2): ThemeContext & Keyboard Shortcuts** | Abdulrahman | `frontend-react/src/context/ThemeContext.jsx`<br>`frontend-react/src/components/QuickSearchModal.jsx`<br>`frontend-react/src/components/Navbar.jsx`<br>`frontend-react/src/App.jsx` | 1. Toggle Light/Dark mode in the navbar and refresh — theme persists via `ThemeContext` + `localStorage`.<br>2. Press `Ctrl + K` (or `Cmd + K` on Mac) from any main page to open Quick Search.<br>3. Search pages/exercises/workouts, navigate with Arrow keys + `Enter`, and press `Esc` to close. |
| **Track 4: Automated Testing & Live CI/CD** | Marwan | `frontend-react/tests/`<br>`tests/README.md`<br>`docs/bonus-testing.md.pdf`<br>`.github/workflows/ci.yml`<br>`deployment/README.md` | 1. Run `cd frontend-react && npm test` to execute all 15 Vitest + React Testing Library tests.<br>2. Check `.github/workflows/ci.yml` for GitHub Actions running build + tests on push/PR.<br>3. Open live Vercel URL: https://frontend-react-six-xi.vercel.app |

---

## Team Members
- **Abdulrahman** — Landing, Dashboard (Recharts), Profile, Navbar & Footer, `ThemeContext`, `ToastContext`, `WorkoutContext`, Bonus Track 1 & Track 3 (Part 2)
- **Marwan** — Vite + Tailwind Setup, Login, Register, Exercise Details, `AuthContext`, `ProtectedRoute`, Bonus Track 4 (Vitest Tests, GitHub Actions CI & Vercel Deployment)
- **Omar Abdelkerem** — Mock API Setup (`backend/`), API Services (`src/services/`), Exercise Library, Routine Builder, Active Workout Tracker, Bonus Track 2 & Track 3 (Part 1), Accessibility & Documentation

---

## Project Folder Structure

```text
Workout-planner/
├── .github/workflows/ci.yml  # GitHub Actions CI (build + test)
├── backend/                  # Mock REST API (json-server + db.json)
│   ├── db.json               # Mock database (exercises, routines, workouts, users)
│   └── package.json
├── frontend-react/           # Main React + Vite + Tailwind application (Phase 3 & 4)
│   ├── src/
│   │   ├── components/       # Navbar, Footer, StatCard, ExerciseCard, RoutineCard, RestTimer, LoadingSpinner, Spinner, ConfirmModal, Toast, SortableExerciseItem, QuickSearchModal, ProtectedRoute, FormField, AddToRoutineModal
│   │   ├── context/          # AuthContext, ThemeContext, ToastContext, WorkoutContext
│   │   ├── hooks/            # Custom hooks (useDebounce.js, useLocalStorage.js)
│   │   ├── pages/            # Landing, Dashboard, ExerciseLibrary, ExerciseDetails, RoutineBuilder, ActiveWorkout, Profile, Login, Register, NotFound
│   │   ├── services/         # API functions (api.js, authService.js, exerciseService.js, routineService.js, workoutService.js, userService.js)
│   │   ├── utils/            # validators.js
│   │   ├── data/             # Initial mock JSON data
│   │   ├── App.jsx           # Lazy routes, ProtectedRoute, and Ctrl+K Quick Search
│   │   └── main.jsx          # App entry point with global Context providers
│   └── tests/                # Vitest + React Testing Library automated tests
├── frontend/                 # Phase 2 static HTML + local Tailwind prototype
├── deployment/               # Deployment documentation & instructions
├── tests/                    # Testing overview README
├── docs/                     # Wireframes, Figma links, design summary, a11y & bonus PDF reports
└── README.md
```

---

## How to Run the Project Locally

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

### 3. Run Automated Tests & Build
```bash
cd frontend-react
npm test
npm run build
```

---

## Mock API Endpoints (`http://localhost:3001`)

| Resource | Endpoints | Used For |
| :--- | :--- | :--- |
| **Exercises** | `GET /exercises`, `GET /exercises/:id`, `POST /exercises`, `PUT /exercises/:id`, `DELETE /exercises/:id` | Exercise Library & Exercise Details |
| **Routines** | `GET /routines`, `GET /routines/:id`, `POST /routines`, `PUT /routines/:id`, `DELETE /routines/:id` | Routine Builder & Active Workout |
| **Workouts** | `GET /workouts`, `POST /workouts`, `DELETE /workouts/:id` | Active Workout completion, Dashboard & Profile |
| **Users** | `GET /users`, `POST /users`, `PATCH /users/:id` | Login, Register & Profile |

---

## Pages & Features

| Route | Page | Access | What It Does |
| :--- | :--- | :--- | :--- |
| `/` | `Landing.jsx` | Public | Home page with hero banner and feature overview |
| `/login`, `/register` | `Login.jsx`, `Register.jsx` | Public | Controlled auth forms with validation connected to `AuthContext` |
| `/exercises` | `ExerciseLibrary.jsx` | Public | Fetch exercises from API, debounced search, URL-synced filters/sort, optimistic CRUD + delete modal |
| `/exercises/:id` | `ExerciseDetails.jsx` | Protected | Single exercise instructions, safety tips, and "Add to Custom Routine" modal |
| `/dashboard` | `Dashboard.jsx` | Protected | Reactive summary cards (`StatCard`) and Recharts Bar & Pie charts via `WorkoutContext` |
| `/routines` | `RoutineBuilder.jsx` | Protected | Create, edit, drag-and-drop reorder (`@dnd-kit`), and delete custom routines via API with optimistic UI |
| `/workout` | `ActiveWorkout.jsx` | Protected | Live workout stopwatch, rest timer, interactive set tables, live volume & calories, and Finish Workout (`POST /workouts`) |
| `/profile` | `Profile.jsx` | Protected | Editable athlete stats, BMI calculator, workout history CRUD, and CSV export |
| `*` | `NotFound.jsx` | Public | Fallback 404 page |

---

## Documentation & Reports (`/docs`)
- **Figma Links**: [docs/figma-link.md](docs/figma-link.md)
- **Design Summary**: [docs/design-summary.md](docs/design-summary.md)
- **Accessibility Audit Report**: [docs/a11y-report.md](docs/a11y-report.md)
- **Bonus Track 1 Performance Report**: [docs/bonus_performance.pdf](docs/bonus_performance.pdf)
- **Bonus Track 4 Testing Report**: [docs/bonus-testing.md.pdf](docs/bonus-testing.md.pdf)
- **Wireframes**: [docs/wireframes/routine-builder-wireframes.png](docs/wireframes/routine-builder-wireframes.png) and [docs/wireframes/active-workout-wireframes.png](docs/wireframes/active-workout-wireframes.png)
