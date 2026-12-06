# Objects — source-backed nouns

One job: catalog durable code objects and point to their owning source. These cards are not specifications.

## Inputs

- Working (this revision): `../../AGENTS.md`, `../../src/`, `../../server/`, `../../docker-compose.yml`, `../../Dockerfile`, `../../Dockerfile.server`, `../../nginx.conf`, `../../vite.config.js`
- Reference (every update): `../_meta/schema.md`, `../_templates/object.md`

Do NOT load: every source file or every cluster. Follow the cluster route and open only the relevant card.

## Process

1. Use a cluster `CONTEXT.md` to locate the card.
2. Verify its claims against the source files named by `entity`.
3. Record only direct ownership and first-order effects; mark unverified claims as `stale` or `stub`.

## Outputs

- `frontend/`: client shell and budget model.
- `domain/`: tax withholding reference tables.
- `server/`: account API and SQLite persistence.
- `deployment/`: Compose service and volume wiring.

## Check

A maintainer checks the cited source and confirms each card links to its owning files and relevant peers.
