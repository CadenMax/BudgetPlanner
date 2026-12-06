# Deployment objects — runtime wiring

One job: locate the container and persistent-volume configuration for the deployed app.

## Inputs

- Working (this revision): `../../../docker-compose.yml`, `../../../Dockerfile`, `../../../Dockerfile.server`, `../../../nginx.conf`
- Reference (every update): `../../_meta/schema.md`, `../../_templates/object.md`

Do NOT load: application source unless a deployment change alters its service boundary.

## Process

1. Use `container-stack.md` for service, port, or volume changes.
2. Verify Compose wiring and related Docker/Nginx files before editing.
3. Follow [`../../processes/deploy.md`](../../processes/deploy.md) for the documented rebuild flow.

## Outputs

- `container-stack.md`

## Check

A maintainer checks the current Compose and Docker configuration, then validates it with `docker compose config` after deployment changes.
