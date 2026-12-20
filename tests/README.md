# Tests

The automated tests live in `frontend-react/tests`.

Run them with:

```
cd frontend-react
npm install
npm test
```

| File | What it covers |
|---|---|
| validators.test.js | Email, password and form validation rules |
| authservice.test.js | Login, register and session storage |
| ProtectedRoute.test.jsx | Redirect to login when logged out |
| Login.test.jsx | Field errors, wrong credentials, successful login |

Result: 4 test files, 15 tests passing.