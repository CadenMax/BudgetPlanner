---
type: object
cluster: frontend
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
entity: ../../../src/BudgetPlannerApp.jsx
---

# Client shell

The client shell is `BudgetPlannerApp`, which gates the authenticated experience and selects the active page.

## Why this shape

This is the single client-level page switch: tabs and authentication state determine which page receives the shared budget model.

## Shape

- Imports `useBudgetModel` and the page components: `../../../src/BudgetPlannerApp.jsx:1-9`.
- Chooses the visible account/admin tabs from the model's user state and gates loading and unauthenticated views: `../../../src/BudgetPlannerApp.jsx:26-38`.
- The top-level page keys include dashboard, tax, lookup tables, history, account, and admin: `../../../src/BudgetPlannerApp.jsx:19-31`.
- The shell owns the persisted theme preference and exposes one theme toggle to authenticated and auth-screen views: `../../../src/BudgetPlannerApp.jsx:32-66`, `../../../src/BudgetPlannerApp.jsx:118`.

## Connected to

- **owns:** Active tab selection, page composition, and theme control state.
- **owned-by:** `src/App.jsx`: `../../../src/App.jsx:1-5`.
- **joins:** [`budget-model.md`](budget-model.md); page components under `src/pages/`.
- **looks-like-but-is-not:** Server-side authorization; hiding a tab is not access control.

## If you change this

- **Hits:** Navigation, page composition, auth loading/empty states, admin-tab visibility, and the global theme toggle.
- **Does not hit:** Tax withholding values in [`../domain/tax-tables.md`](../domain/tax-tables.md).

## Surfaces

| Surface | Role |
|---|---|
| Browser | Renders authenticated navigation and pages |
| `useBudgetModel` | Supplies user, budget state, and actions |

## See

- Source: `../../../src/BudgetPlannerApp.jsx`
- Related: [`budget-model.md`](budget-model.md), [`../server/api-and-storage.md`](../server/api-and-storage.md)
