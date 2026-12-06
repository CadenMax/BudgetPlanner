---
type: process
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
consumes: [../objects/frontend/budget-model.md, ../objects/server/api-and-storage.md]
produces: [../objects/frontend/budget-model.md, ../objects/server/api-and-storage.md]
---

# Budget load and save

The client hydrates a user's budget from the API and saves later edits back to that user's SQLite record.

## Input → Movement → Output

The API returns the authenticated user's `budget_json`. The client applies it to model state and sends state changes as a debounced `PUT`. The server validates and stores the JSON for the current user.

## Why this shape

The browser is an editing surface, not a second database; the server scopes durable writes to the authenticated user.

## Steps

1. The client checks the session and requests `/api/budget`: `../../src/hooks/useBudgetModel.js:150-165`.
2. `applyBudget` maps the persisted value into client state: `../../src/hooks/useBudgetModel.js:102-112`.
3. A 300 ms debounce sends the current budget to `PUT /api/budget`: `../../src/hooks/useBudgetModel.js:167-178`.
4. The server reads or writes `budget_json` for `req.user.id`: `../../server/index.js:210-213`, `../../server/index.js:323-327`.

## If you change this

- **Hits:** Budget state hydration, edit persistence, API validation, and SQLite serialization.
- **Does not hit:** Account role rules unless the authenticated budget route boundary changes.

## Surfaces

| Surface | Role |
|---|---|
| Frontend pages | Edit and render in-memory budget values |
| Express API | Reads and validates account-scoped payloads |
| SQLite | Durably stores the account budget JSON |

## See

- Objects: [`../objects/frontend/budget-model.md`](../objects/frontend/budget-model.md), [`../objects/server/api-and-storage.md`](../objects/server/api-and-storage.md)
- Source: `../../src/hooks/useBudgetModel.js`, `../../server/index.js`
