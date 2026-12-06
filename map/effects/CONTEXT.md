# Change impact — first-order routing

This file is a catalog of cards to open before a change. It does not duplicate their dependency details or claim what outside the repository points into it.

## Inputs

- Reference (every update): `../_meta/schema.md`, `../objects/`, `../processes/`

Do NOT load: every card when one row matches the requested change.

## If changing

| Change area | Open these cards |
|---|---|
| App navigation, auth gate, or page composition | [`../objects/frontend/client-shell.md`](../objects/frontend/client-shell.md), [`../processes/authentication.md`](../processes/authentication.md) |
| Light/dark theme, global colors, or theme controls | [`../objects/frontend/theme.md`](../objects/frontend/theme.md), [`../objects/frontend/client-shell.md`](../objects/frontend/client-shell.md) |
| Budget values, calculations, hydration, saves, or captures | [`../objects/frontend/budget-model.md`](../objects/frontend/budget-model.md), [`../objects/server/api-and-storage.md`](../objects/server/api-and-storage.md), [`../processes/budget-load-save.md`](../processes/budget-load-save.md) |
| Tax bands, profiles, or withholding | [`../objects/domain/tax-tables.md`](../objects/domain/tax-tables.md), [`../objects/frontend/budget-model.md`](../objects/frontend/budget-model.md) |
| Login, registration, session, roles, or account storage | [`../objects/server/api-and-storage.md`](../objects/server/api-and-storage.md), [`../processes/authentication.md`](../processes/authentication.md) |
| Docker service, proxy, port, or persistent volume | [`../objects/deployment/container-stack.md`](../objects/deployment/container-stack.md), [`../processes/deploy.md`](../processes/deploy.md) |

## External consumers

None known as of 2026-12-06, per repository owner. Ask again before moving or renaming paths; outside references are not discoverable from this index.

## Check

A maintainer starts from the relevant row, checks each card's cited source, and confirms whether the proposed change stays within its listed first-order impact.
