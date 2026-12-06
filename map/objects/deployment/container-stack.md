---
type: object
cluster: deployment
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
entity: ../../../docker-compose.yml
---

# Container stack

Docker Compose wires the frontend image, internal API, and persistent SQLite data volume.

## Why this shape

The frontend and API are separate services, while the named volume keeps account and budget data outside replaceable containers.

## Shape

- `budgetelite` builds the frontend image, exposes host port `3684`, and depends on `api`: `../../../docker-compose.yml:1-12`.
- `api` builds from `Dockerfile.server` and mounts `budgetelite-data` at `/app/data`: `../../../docker-compose.yml:14-22`.
- The named volume is declared at the Compose root: `../../../docker-compose.yml:23-24`.
- The frontend image builds the app and serves its output with Nginx: `../../../Dockerfile:13-24`.
- Nginx proxies `/api/` to the API service and falls back to `index.html` for client-side routes: `../../../nginx.conf:8-14`, `../../../nginx.conf:23-26`.

## Connected to

- **owns:** Container service names, host port mapping, and the named data volume.
- **owned-by:** `docker-compose.yml`.
- **joins:** [`../server/api-and-storage.md`](../server/api-and-storage.md); `Dockerfile`, `Dockerfile.server`, and `nginx.conf`.
- **looks-like-but-is-not:** Application-level budget persistence behavior.

## If you change this

- **Hits:** Container networking, frontend/API startup, port exposure, or persistence across rebuilds.
- **Does not hit:** React page behavior unless service URLs or proxy boundaries change.

## Surfaces

| Surface | Role |
|---|---|
| Docker Compose | Starts and connects frontend/API services |
| `budgetelite-data` | Persists SQLite data across container replacement |
| Nginx | Serves the UI and proxies API requests |

## See

- Source: `../../../docker-compose.yml`
- Related: `../../../Dockerfile`, `../../../nginx.conf`
- Related: [`../server/api-and-storage.md`](../server/api-and-storage.md)
