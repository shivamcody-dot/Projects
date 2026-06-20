# PRD — Hibachi Grill & Supreme Buffet

## Original Problem Statement
Restaurant website for "Hibachi Grill and Supreme Buffet" — a sizable venue for unlimited
portions of Chinese & Japanese faves, including grilled meats & sushi.
Core features: Interactive Buffet Menu with filters, Takeaway Online Ordering, Online Table
Reservation system. Auth: simple JWT email/password custom auth. Theme: Organic & Earthy
aesthetic restaurant. Service options: Takeaway, Dine-in, Delivery. English language.

## Architecture
- Frontend: React (CRA + Craco), Tailwind, shadcn/ui, react-router, framer-motion.
- Backend: FastAPI + Motor (async MongoDB). All routes under `/api`.
- Auth: Custom JWT (access + refresh) via httponly cookies and Bearer header support.
- DB collections: users, menu_items, reservations, orders, login_attempts.

## User Personas
- Guest diner: browses menu, orders takeaway, books a table without account.
- Registered user: same plus tracked orders/reservations.
- Admin (admin@example.com): dashboard with stats, manage order/reservation status, add menu items.

## Core Requirements (static)
- Filterable interactive menu (category + dietary).
- Takeaway online ordering with cart + checkout.
- Online table reservation (date/time/guests).
- JWT auth (register/login/logout/me) with brute-force lockout.
- Organic & Earthy premium aesthetic per design_guidelines.json.

## Implemented (2026-06-20)
- Fixed blocking frontend crash: craco.config.js webpack-dev-server v5 schema error
  (`https: false` not deleted by truthy check) — now unconditionally removed. Frontend renders.
- Backend full API: auth, menu (13 seeded items), reservations, orders, admin stats/status updates.
- Fixed get_current_user returning `_id` not `id` (was 500 on logged-in reservation/order create).
- Fixed brute-force lockout to use X-Forwarded-For real client IP (LB-aware).
- Fixed OrderItemSchema quantity Field typo (`g=0` -> `gt=0`).
- Verified: menu fetch, admin login, register, logged-in reservation + order (HTTP 200).
- Testing agent: 16/16 backend pass after fixes; frontend guest+admin flows pass.

## Backlog
- P1: Add Playwright coverage for logged-in checkout/reservation flows.
- P2: Whitelist/enum validation for PATCH status values.
- P2: Migrate FastAPI startup/shutdown to lifespan context manager.
- P2: Delivery option flow (currently takeaway + dine-in reservation only).

## Next Tasks
- Await user feedback on design/content; expand menu imagery and About/Hours/Contact sections.
