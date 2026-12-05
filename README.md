# Workout-planner

A collaborative university course project for **SW 302: User Interface Development** (Fall 2026).  
**Fitness & Workout Planner** frontend application built with HTML5 and Tailwind CSS.

---

## Member 3: Routine Builder and Active Workout Tracker

### Pages Delivered
1. **Routine Builder (Desktop)**: [`frontend/routine-builder.html`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/frontend/routine-builder.html)
   - Desktop and tablet responsive layout for creating, reordering, and configuring routine sets, target reps, and rest intervals.
2. **Routine Builder (Mobile)**: [`frontend/routine-builder-mobile.html`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/frontend/routine-builder-mobile.html)
   - Dedicated 390px-first mobile view (iPhone 16 viewport) with collapsible drawer and fixed bottom navigation bar.
3. **Active Workout Tracker (Desktop)**: [`frontend/active-workout.html`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/frontend/active-workout.html)
   - Live workout session interface with elapsed timer, workout volume metrics, rest timer widget, and set performance tables.
4. **Active Workout Tracker (Mobile)**: [`frontend/active-workout-mobile.html`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/frontend/active-workout-mobile.html)
   - Ergonomic gym-mode mobile interface designed for one-handed operation with sticky top bar, 44px+ tap targets, and large checkboxes.

### Setup and Build Instructions
All Tailwind CSS styles are compiled locally via the Tailwind CLI without any external CDN dependencies.

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies (Tailwind CLI v4)
npm install

# Build compiled CSS bundle
npm run build:css

# Watch for real-time CSS changes during development
npm run watch:css
```

The compiled CSS output is committed to [`frontend/dist/output.css`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/frontend/dist/output.css) so the pages render out-of-the-box in any browser without requiring an active build process.

### Accessibility (WCAG 2.1 AA) Highlights
- **100% Automated Axe-Core Conformance**: 0 accessibility violations across all Member 3 pages.
- **Strict Semantic Landmarks**: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, exactly one `<h1>` per page.
- **Form Controls & ARIA**: Visible linked `<label for="id">` on every input; explicit `aria-label` on all icon-only buttons; `aria-current="page"` on active navigation links; `aria-expanded` and `aria-controls` on mobile drawer buttons.
- **Accessible Timers & Tables**: Timers implement `role="timer"` with `aria-live="polite"`; set tables use real semantic HTML `<table>` elements with `<th scope="col">` and `<th scope="row">`.
- **Keyboard Navigation & Hit Targets**: Visible focus rings (`focus-visible:ring-2`), "Skip to main content" links, and minimum 44×44px touch targets.

### Documentation & Design Artifacts
- **Figma Design File**: [Member 3 Figma Wireframes](https://www.figma.com/make/pkDZL2bwZhThEP2lX51AiD/Fitness-Planner-Wireframes?t=PWsvfZLEtGskS5ib-20&fullscreen=1)
- **Exported Wireframes**: [`docs/wireframes/routine-builder-wireframes.png`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/wireframes/routine-builder-wireframes.png) and [`docs/wireframes/active-workout-wireframes.png`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/wireframes/active-workout-wireframes.png)
- **Design System Summary**: [`docs/design-summary.md`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/design-summary.md)
- **Accessibility Audit Report**: [`docs/a11y-report.md`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/a11y-report.md)
- **Figma AI Prompts**: [`docs/figma-prompt.md`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/figma-prompt.md)
- **Figma Links Index**: [`docs/figma-link.md`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/figma-link.md)
- **Lighthouse / Axe Audit Artifacts**: [`docs/lighthouse/`](file:///mnt/c/Users/oa304/OneDrive/Desktop/UI%20project/docs/lighthouse/)

---

## Phase 3: Core React Components (SPA)

The static Phase 2 prototype has been migrated into a responsive React Single Page Application (SPA) inside `frontend-react/`, built with **Vite**, **React**, **React Router**, **Recharts**, and locally installed **Tailwind CSS v4** (no CDN).

### Local Setup Instructions
```bash
# Navigate to the React app directory
cd frontend-react

# Install dependencies
npm install

# Start the local development server
npm run dev

# Build for production
npm run build
```

### Implemented Pages & Routes
| Route | Page Component | Key Features |
| :--- | :--- | :--- |
| `/` | `Landing.jsx` | Hero section, key features grid, navigation to Dashboard/Login/Register |
| `/dashboard` | `Dashboard.jsx` | Reactive summary cards (`StatCard`), Recharts BarChart & PieChart, quick workout logger synced via `localStorage` |
| `/exercises` | `ExerciseLibrary.jsx` | Real-time search, muscle category filters, difficulty filter, sorting, and Add/Edit/Delete exercises (`localStorage`) |
| `/exercises/:id` | `ExerciseDetails.jsx` | Dynamic route parameter (`:id`), exercise steps, safety tips, and "Add to Custom Routine" modal with validation |
| `/routines` | `RoutineBuilder.jsx` | Controlled routine form with client-side validation, exercise ordering, saved routines CRUD (`localStorage`), and Start Workout launch |
| `/workout` | `ActiveWorkout.jsx` | Live elapsed timer, interactive set tables (weight/reps/done), live volume & calorie stats, `RestTimer`, and Finish Workout saving to `workoutHistory` |
| `/profile` | `Profile.jsx` | Editable user stats with live BMI calculation, workout history list, and CSV export |
| `/login` & `/register` | `Login.jsx`, `Register.jsx` | Controlled auth forms with client-side validation and error messages |
| `*` | `NotFound.jsx` | Fallback 404 Not Found page |

### Component Structure (`frontend-react/src/`)
```text
src/
├── components/
│   ├── Navbar.jsx        # Responsive header, <NavLink> active states, mobile drawer, dark mode toggle
│   ├── Footer.jsx        # Shared footer
│   ├── StatCard.jsx      # Reusable metric card (Dashboard & Active Workout)
│   ├── ExerciseCard.jsx  # Reusable exercise item card (Exercise Library)
│   ├── RoutineCard.jsx   # Reusable saved routine card (Routine Builder)
│   └── RestTimer.jsx     # Interactive countdown rest timer widget
├── data/
│   └── exercises.json    # Structured mock exercise dataset
├── pages/
│   ├── Landing.jsx
│   ├── Dashboard.jsx
│   ├── ExerciseLibrary.jsx
│   ├── ExerciseDetails.jsx
│   ├── RoutineBuilder.jsx
│   ├── ActiveWorkout.jsx
│   ├── Profile.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   └── NotFound.jsx
├── App.jsx               # Client-side routing and dark mode persistence
└── main.jsx              # BrowserRouter entry point
```

