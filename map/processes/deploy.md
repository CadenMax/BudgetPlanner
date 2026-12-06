---
type: process
universe: live
status: verified
verified_on: 2026-12-06
revision: main@c04b899
consumes: [../objects/deployment/container-stack.md]
produces: []
---

# Deploy

The documented update flow pulls the repository revision and rebuilds/restarts the Compose services.

## Input → Movement → Output

The current repository revision and Compose/Docker configuration are the inputs. `docker compose up --build -d` rebuilds and starts the services. The output is the updated frontend/API stack with the named data volume retained.

## Why this shape

The named SQLite volume must persist independently of replaceable containers.

## Steps

1. The README documents `git pull` followed by `docker compose up --build -d`: `../../README.md:221-225`.
2. Compose mounts the named `budgetelite-data` volume for the API: `../../docker-compose.yml:14-24`.

## If you change this

- **Hits:** Image build contexts, service wiring, exposed port, and persistent storage.
- **Does not hit:** Budget calculation behavior unless the built application changes.

## Surfaces

| Surface | Role |
|---|---|
| Maintainer | Runs the documented update |
| Docker Compose | Rebuilds and starts services |
| `budgetelite-data` | Retains account and budget records |

## See

- Objects: [`../objects/deployment/container-stack.md`](../objects/deployment/container-stack.md)
- Source: `../../README.md`, `../../docker-compose.yml`
