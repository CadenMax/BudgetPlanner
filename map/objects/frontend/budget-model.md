---
type: object
cluster: frontend
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
entity: ../../../src/hooks/useBudgetModel.js
---

# Client budget model

`useBudgetModel` owns client budget state, derived values, API hydration, and debounced persistence.

## Why this shape

It centralizes the state shared by multiple pages and keeps browser calculations and server persistence in one client boundary.

## Shape

- Uses tax tables and budget definitions as inputs: `../../../src/hooks/useBudgetModel.js:1-4`.
- Resolves withholding from a threshold row using the row's rate and base: `../../../src/hooks/useBudgetModel.js:6-17`.
- Holds income, tax-profile, section, account, and capture state: `../../../src/hooks/useBudgetModel.js:40-55`.
- Applies a loaded budget to state: `../../../src/hooks/useBudgetModel.js:102-112`.
- Loads the current user/budget and debounces `PUT /api/budget` by 300 ms: `../../../src/hooks/useBudgetModel.js:150-178`.

## Connected to

- **owns:** Client-side budget state and derived calculations.
- **owned-by:** [`client-shell.md`](client-shell.md) consumes and passes the model.
- **joins:** [`../domain/tax-tables.md`](../domain/tax-tables.md), [`../server/api-and-storage.md`](../server/api-and-storage.md), and budget page components.
- **looks-like-but-is-not:** Persistent storage; server-side SQLite remains the durable store.

## If you change this

- **Hits:** Dashboard, tax calculator, history/capture flows, API hydration, and budget saves.
- **Does not hit:** Server authorization rules unless API request or account behavior changes.

## Surfaces

| Surface | Role |
|---|---|
| Frontend pages | Read derived values and call model actions |
| `/api/auth/*`, `/api/budget*` | Hydrates, updates, and captures user data |

## See

- Source: `../../../src/hooks/useBudgetModel.js`
- Related: [`client-shell.md`](client-shell.md), [`../server/api-and-storage.md`](../server/api-and-storage.md), [`../domain/tax-tables.md`](../domain/tax-tables.md)
