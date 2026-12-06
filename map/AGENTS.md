# Budget Elite code map

This map describes the repository's live code and first-order change impact. The source tree remains authoritative.

## Where things live

| Folder | What it holds |
|---|---|
| [`objects/`](objects/CONTEXT.md) | Source-backed cards for frontend, domain data, server, and deployment |
| [`processes/`](processes/CONTEXT.md) | Authentication, budget persistence, and deployment flows |
| [`effects/`](effects/CONTEXT.md) | What to read before changing a mapped area |
| [`_meta/schema.md`](_meta/schema.md) | Card types, status, and citation rules |

## Route by task

| If changing or understanding | Start here |
|---|---|
| App shell or client calculations | [`objects/frontend/`](objects/frontend/CONTEXT.md) |
| Light/dark appearance or theme controls | [`objects/frontend/theme.md`](objects/frontend/theme.md), [`objects/frontend/`](objects/frontend/CONTEXT.md) |
| Budget/tax reference data | [`objects/domain/`](objects/domain/CONTEXT.md) |
| API, accounts, or persistence | [`objects/server/`](objects/server/CONTEXT.md) |
| Docker or deployment wiring | [`objects/deployment/`](objects/deployment/CONTEXT.md) |
| Cross-cutting change | [`effects/CONTEXT.md`](effects/CONTEXT.md) |
| Runtime flow | [`processes/`](processes/CONTEXT.md) |

Read only the relevant card and its cited source. Source code wins if this map disagrees.
