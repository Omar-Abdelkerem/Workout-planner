# Bonus Track 4: Testing, CI and Deployment (Person C)

## Tools

- Vitest as the test runner
- React Testing Library and user-event for component tests
- jsdom to simulate the browser
- GitHub Actions for CI
- Vercel for deployment

## Tests

15 tests in 4 files, all passing, located in `frontend-react/tests`.

1. validators.test.js (6 tests): checks email format, password rules, empty login form errors, a valid register form, and mismatched passwords.
2. authservice.test.js (4 tests): logs in the demo user without exposing the password, rejects a wrong password, rejects a duplicate email, and saves, reads and clears the session.
3. ProtectedRoute.test.jsx (2 tests): a logged-out visitor is redirected to the login page, and a logged-in user sees the private page.
4. Login.test.jsx (3 tests): empty submit shows field errors, wrong credentials show an error message, and the demo user logs in and leaves the login page.

Run with `npm test` inside `frontend-react`.

## Continuous Integration

File: `.github/workflows/ci.yml`

On every push and pull request to `main`, GitHub Actions installs dependencies with `npm ci`, runs `npm run build`, then runs `npm test`. A failing build or test fails the check.

## Deployment

The app is deployed on Vercel from the `frontend-react` folder. `vercel.json` rewrites all routes to `index.html` so refreshing a React Router page does not return a 404.

Live URL: https://frontend-react-six-xi.vercel.app

Demo login: `demo@workout.com` / `Demo1234`

## Challenges

- Test files were first pasted into the wrong `tests` folder, so Vitest found empty files and reported "No test suite found". Moving them into `frontend-react/tests` fixed it.
- The fake API uses a delay, so tests that wait for results use `findByText` with a timeout instead of `getByText`.