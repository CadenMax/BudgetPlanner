---
type: object
cluster: server
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
entity: ../../../server/index.js
---

# Account API and storage

`server/index.js` owns the Express API, SQLite user/session records, account authorization, and per-user budget persistence.

## Why this shape

The server is the authorization and persistence boundary; browser visibility does not grant access and SQLite remains the durable store.

## Shape

- SQLite stores users, password hashes, role flags, per-user `budget_json`, sessions, and audit entries: `../../../server/index.js:15-40`.
- `requireUser`, `requireAdmin`, and `requireOwner` enforce server-side access: `../../../server/index.js:101-128`.
- Registration and login validate inputs, hash passwords, and start sessions: `../../../server/index.js:144-174`.
- `GET /api/budget` returns only the current user's saved budget: `../../../server/index.js:210-213`.
- `PUT /api/budget` validates and stores the current user's budget JSON: `../../../server/index.js:323-327`.

## Connected to

- **owns:** API route behavior, access checks, SQLite schema, and account-scoped persistence.
- **owned-by:** `server/index.js`.
- **joins:** [`../frontend/budget-model.md`](../frontend/budget-model.md), [`../../processes/authentication.md`](../../processes/authentication.md), and [`../../processes/budget-load-save.md`](../../processes/budget-load-save.md).
- **looks-like-but-is-not:** Client-side tab visibility or React state.

## If you change this

- **Hits:** Authenticated requests, account/admin operations, SQLite compatibility, and persisted budgets.
- **Does not hit:** Tax table values unless a budget or API contract changes.

## Surfaces

| Surface | Role |
|---|---|
| Browser via `/api` | Reads and writes account/budget data |
| SQLite file | Stores account, session, audit, and budget data |
| Admin UI | Uses server-enforced admin endpoints |

## See

- Source: `../../../server/index.js`
- Related: [`../frontend/budget-model.md`](../frontend/budget-model.md), [`../../processes/authentication.md`](../../processes/authentication.md), [`../../processes/budget-load-save.md`](../../processes/budget-load-save.md)
