# Domain Model

## Purpose

Document the business concepts, their invariants, and relationships. Use language that a product
owner would recognize; keep transport and database details out.

## Core concepts

| Concept         | Definition                                           | Invariants                                       |
| --------------- | ---------------------------------------------------- | ------------------------------------------------ |
| User            | An identity that can authenticate and own resources. | Unique identifier; one active account per email. |
| Session / Token | A credential granting time-limited access.           | Expires; can be revoked.                         |
| Device          | A registered client belonging to a user.             | Belongs to exactly one user.                     |

## Relationships

- A `User` owns zero or more `Device` records and sessions.
- A session references exactly one `User`.
- Feature-specific entities are documented in `docs/team/modules/module-name.md`.

## Rules of thumb

- Domain types describe meaning; DTOs describe transport; database models describe storage.
- Keep validation of domain invariants close to the domain, and validate external DTOs at the edge.
- When a concept changes, update this page, affected module docs, and the ADR if architecture is
  affected.
