---
type: process
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
consumes: [../objects/frontend/client-shell.md, ../objects/server/api-and-storage.md]
produces: [../objects/frontend/client-shell.md, ../objects/server/api-and-storage.md]
---

# Authentication

Registration, login, session inspection, and logout move the browser between unauthenticated and authenticated application state.

## Input → Movement → Output

Credentials enter through the client. The browser sends same-origin API requests; the server validates credentials and returns the user/session result. The client gates the application and clears local state on logout.

## Why this shape

The server is the access-control authority; client-side page gating is presentation only.

## Steps

1. `apiRequest` sends same-origin requests; `useBudgetModel` sends registration and login requests, then stores returned user state: `../../src/hooks/useBudgetModel.js:29-37`, `../../src/hooks/useBudgetModel.js:114-140`.
2. On mount, the client checks `/api/auth/me` and hydrates the budget for an authenticated user: `../../src/hooks/useBudgetModel.js:150-165`.
3. The server validates registration/login inputs and handles login/logout/session inspection: `../../server/index.js:144-186`.
4. `BudgetPlannerApp` shows the loading state, auth screen, or authenticated pages: `../../src/BudgetPlannerApp.jsx:26-38`.

## If you change this

- **Hits:** Auth screen, account/session API, authenticated app gating, and any API middleware assumptions.
- **Does not hit:** Tax table contents unless authentication changes the tax-data contract.

## Surfaces

| Surface | Role |
|---|---|
| Browser | Collects credentials and holds the returned user state |
| Express API | Validates credentials and serves session state |
| SQLite | Stores user and session records |

## See

- Objects: [`../objects/frontend/client-shell.md`](../objects/frontend/client-shell.md), [`../objects/server/api-and-storage.md`](../objects/server/api-and-storage.md)
- Source: `../../src/hooks/useBudgetModel.js`, `../../server/index.js`
