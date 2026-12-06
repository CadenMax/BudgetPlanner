# Budget Elite map — repository system map

One job: route code changes to the owning source files and their first-order effects. This map never replaces application code or deployment documentation.

## Inputs

- Working (this revision): `../AGENTS.md`, `../src/`, `../server/`, `../docker-compose.yml`, `../Dockerfile`, `../Dockerfile.server`, `../nginx.conf`, `../vite.config.js`
- Reference (every update): `_meta/schema.md`, `_templates/`

Do NOT load: every card or the full repository at once. Follow a relevant route in `AGENTS.md`, then read only its card and source.

## Universe and source of truth

- `live`: verified behavior in the current source tree. Source files own the facts; cards cite them.
- `leftover`: present but no longer the main path. Touch only when that path is in scope.
- `ghost`: named but not wired. Do not implement against it.
- The code and runtime configuration are authoritative; this map is a navigational index, not a second specification.

## External consumers

None known; the repository owner reported none on 2026-12-06. Recheck absolute-path configs, scheduled jobs, or agent setups before changing repository paths.

## Update and check

1. Verify changed claims against the source at the current revision; mark affected cards stale until rechecked.
2. Update `Hits` / `Does not hit` and citations on affected cards.
3. From the repository root, run `python -I map/_tools/index.py map/objects/frontend map/objects/domain map/objects/server map/objects/deployment map/processes`.
4. From the repository root, run `python -I map/_tools/links.py map`.
5. A maintainer cold-walks the route from `map/AGENTS.md` to one card and confirms its citations and links resolve.

## Outputs

- Source-backed object and process cards under `objects/` and `processes/`.
- Generated `_index.md` files in card folders.
- [`effects/CONTEXT.md`](effects/CONTEXT.md), the change-impact router.

## Check

A maintainer follows the map's route for a proposed change, opens the cited source, and confirms the first-order effects before treating a card as verified.
