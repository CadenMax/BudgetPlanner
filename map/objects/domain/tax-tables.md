---
type: object
cluster: domain
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
entity: ../../../src/data/taxTables.js
---

# Tax tables

`taxTables.js` provides tax-year/profile withholding rows consumed by the client budget model.

## Why this shape

Keeping threshold/rate/base rows in data lets the model select the applicable band without embedding each profile's table in the calculation.

## Shape

- Profiles are represented as ordered rows containing `threshold`, `rate`, and `base`: `../../../src/data/taxTables.js:1-20`.
- The model looks up a table row and computes withholding from its rate and base: `../../../src/hooks/useBudgetModel.js:6-17`.
- Available tax profiles derive from the selected year: `../../../src/hooks/useBudgetModel.js:70-77`.

## Connected to

- **owns:** Tax-year/profile withholding table values.
- **owned-by:** `src/data/taxTables.js`.
- **joins:** [`../frontend/budget-model.md`](../frontend/budget-model.md).
- **looks-like-but-is-not:** Budget item definitions or persisted user budgets.

## If you change this

- **Hits:** Withholding calculations, tax-profile choices, and tax lookup displays.
- **Does not hit:** Account authentication or Docker volume wiring.

## Surfaces

| Surface | Role |
|---|---|
| `useBudgetModel` | Reads the active profile and computes withholding |
| Tax calculator and lookup pages | Display calculation inputs and reference values |

## See

- Source: `../../../src/data/taxTables.js`
- Calculation: `../../../src/hooks/useBudgetModel.js`
- Related: [`../frontend/budget-model.md`](../frontend/budget-model.md)
