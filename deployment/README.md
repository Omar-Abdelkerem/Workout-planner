# Deployment

## Live URL

https://frontend-react-six-xi.vercel.app

## Platform

Vercel, deployed from the `frontend-react` folder (Vite + React).

## Settings

- Root directory: `frontend-react`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- `frontend-react/vercel.json` rewrites every path to `index.html` so React Router works on refresh.

## Demo login

- Email: `demo@workout.com`
- Password: `Demo1234`

## Redeploy

```
cd frontend-react
npx vercel --prod
```