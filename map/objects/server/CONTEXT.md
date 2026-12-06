# Server objects — API and persistence

One job: locate the server-owned account, authorization, and per-user budget boundary.

## Inputs

- Working (this revision): `../../../server/index.js`
- Reference (every update): `../../_meta/schema.md`, `../../_templates/object.md`

Do NOT load: unrelated frontend pages unless a linked process or impact card requires them.

## Process

1. Use `api-and-storage.md` for endpoints, account/session rules, or SQLite persistence.
2. Verify authorization and input checks in the route implementation, not just its UI caller.
3. Follow process cards for cross-boundary behavior.

## Outputs

- `api-and-storage.md`

## Check

A maintainer confirms each endpoint and persistence claim against `server/index.js`.
