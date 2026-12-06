# Frontend objects — client shell and model

One job: route frontend changes to the shell or the client-side budget model.

## Inputs

- Working (this revision): `../../../src/BudgetPlannerApp.jsx`, `../../../src/pages/AuthScreen.jsx`, `../../../src/index.css`, `../../../src/hooks/useBudgetModel.js`
- Reference (every update): `../../_meta/schema.md`, `../../_templates/object.md`

Do NOT load: unrelated page implementations unless a card's `Hits` directs there.

## Process

1. Start with `client-shell.md` for navigation and auth gating.
2. Start with `theme.md` for light/dark selection, persistence, or global visual tokens.
3. Start with `budget-model.md` for client state, calculations, hydration, or save behavior.
4. Verify cited line ranges and update linked impact cards when a boundary changes.

## Outputs

- `client-shell.md`
- `theme.md`
- `budget-model.md`

## Check

A maintainer follows the card's `See` links and confirms citations and first-order effects against the current source.
