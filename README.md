# Workout-planner

A collaborative university course project for **SW 302: User Interface Development** (Fall 2026).  
**Fitness & Workout Planner** frontend application built with HTML5, Tailwind CSS and React.

---

## Live Demo

- URL: https://frontend-react-six-xi.vercel.app
- Demo login: `demo@workout.com` / `Demo1234`
- Deployment details: [`deployment/README.md`](deployment/README.md)

---

## React App Setup

```bash
cd frontend-react
npm install
npm run dev
npm test
npm run build
```

---

## Marwan: Authentication, Exercise Details and Bonus Track 4

### Features Delivered
- **Login and Register** with controlled inputs, field-level validation and error messages for wrong credentials and duplicate emails.
- **Global auth state** with React Context (`AuthContext`), session saved in `localStorage` so a refresh keeps the user logged in.
- **Protected routes** (`ProtectedRoute`) that redirect logged-out users to Login and send them back to the page they wanted.
- **Exercise Details** page loaded by URL id (`/exercises/:id`) with loading spinner, "not found" state and retry button.
- **Add to Custom Routine** modal with sets and reps validation, closes with Esc, saves to `localStorage` under the key `routine`.
- **Logout** button in the navigation bar.

### Structure
- `frontend-react/src/context/AuthContext.jsx`
- `frontend-react/src/services/authService.js`
- `frontend-react/src/services/exerciseService.js`
- `frontend-react/src/utils/validators.js`
- `frontend-react/src/components/` (`ProtectedRoute`, `FormField`, `Spinner`, `AddToRoutineModal`)
- `frontend-react/src/pages/` (`Login`, `Register`, `ExerciseDetails`)

### Bonus Track 4
- 15 Vitest + React Testing Library tests in [`frontend-react/tests`](frontend-react/tests) (see [`tests/README.md`](tests/README.md))
- Write-up: [`docs/bonus_testing.md`](docs/bonus_testing.md)
- GitHub Actions CI: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs build and tests
- Live deployment on Vercel: https://frontend-react-six-xi.vercel.app

---

## Member 3: Routine Builder and Active Workout Tracker

### Pages Delivered
1. **Routine Builder (Desktop)**: [`frontend/routine-builder.html`](frontend/routine-builder.html)
   - Desktop and tablet responsive layout for creating, reordering, and configuring routine sets, target reps, and rest intervals.
2. **Routine Builder (Mobile)**: [`frontend/routine-builder-mobile.html`](frontend/routine-builder-mobile.html)
   - Dedicated 390px-first mobile view (iPhone 16 viewport) with collapsible drawer and fixed bottom navigation bar.
3. **Active Workout Tracker (Desktop)**: [`frontend/active-workout.html`](frontend/active-workout.html)
   - Live workout session interface with elapsed timer, workout volume metrics, rest timer widget, and set performance tables.
4. **Active Workout Tracker (Mobile)**: [`frontend/active-workout-mobile.html`](frontend/active-workout-mobile.html)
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

The compiled CSS output is committed to [`frontend/dist/output.css`](frontend/dist/output.css) so the pages render out-of-the-box in any browser without requiring an active build process.

### Accessibility (WCAG 2.1 AA) Highlights
- **100% Automated Axe-Core Conformance**: 0 accessibility violations across all Member 3 pages.
- **Strict Semantic Landmarks**: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, exactly one `<h1>` per page.
- **Form Controls & ARIA**: Visible linked `<label for="id">` on every input; explicit `aria-label` on all icon-only buttons; `aria-current="page"` on active navigation links; `aria-expanded` and `aria-controls` on mobile drawer buttons.
- **Accessible Timers & Tables**: Timers implement `role="timer"` with `aria-live="polite"`; set tables use real semantic HTML `<table>` elements with `<th scope="col">` and `<th scope="row">`.
- **Keyboard Navigation & Hit Targets**: Visible focus rings (`focus-visible:ring-2`), "Skip to main content" links, and minimum 44×44px touch targets.

### Documentation & Design Artifacts
- **Figma Design File**: [Member 3 Figma Wireframes](https://www.figma.com/make/pkDZL2bwZhThEP2lX51AiD/Fitness-Planner-Wireframes?t=PWsvfZLEtGskS5ib-20&fullscreen=1)
- **Exported Wireframes**: [`docs/wireframes/routine-builder-wireframes.png`](docs/wireframes/routine-builder-wireframes.png) and [`docs/wireframes/active-workout-wireframes.png`](docs/wireframes/active-workout-wireframes.png)
- **Design System Summary**: [`docs/design-summary.md`](docs/design-summary.md)
- **Accessibility Audit Report**: [`docs/a11y-report.md`](docs/a11y-report.md)
- **Figma AI Prompts**: [`docs/figma-prompt.md`](docs/figma-prompt.md)
- **Figma Links Index**: [`docs/figma-link.md`](docs/figma-link.md)
- **Lighthouse / Axe Audit Artifacts**: [`docs/lighthouse/`](docs/lighthouse/)