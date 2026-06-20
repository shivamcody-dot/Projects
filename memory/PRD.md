# PRD — Hibachi Grill & Supreme Buffet

## Original Problem Statement
Build a restaurant website for "Hibachi Grill and Supreme Buffet" — a sizable venue for unlimited portions of Chinese & Japanese favorites including grilled meats & sushi.
Core features requested: Interactive Buffet Menu with filters, Takeaway Online Ordering, Online Table Reservation System.
Auth: Simple JWT-based email/password custom auth. Theme: Organic & Earthy aesthetic food restaurant.
No external AI integrations.

## Architecture
- **Frontend**: React 19 + CRACO + Tailwind + shadcn/ui. Routes: `/`, `/menu`, `/reservations`, `/order`, `/login`, `/register`, `/admin`. Context hooks: `useAuth`, `useCart`.
- **Backend**: FastAPI + Motor (async MongoDB). All routes prefixed `/api`. JWT auth (httponly cookies + Bearer support), bcrypt password hashing, brute-force lockout (5 attempts / 15 min, keyed by email).
- **DB (MongoDB)**: `users`, `menu_items`, `reservations`, `orders`, `login_attempts`. Seeds: 1 admin + 13 menu items on startup.

## User Personas
- **Guest diner**: browses menu, places takeaway order, books a table (no login required).
- **Registered user**: same + views own orders/reservations history.
- **Admin/Manager**: dashboard with stats, manages menu, updates order/reservation statuses.

## Implemented (2026-06-20)
- Fixed frontend boot crash (webpack-dev-server v5 `https` schema error in craco.config.js — unconditional delete).
- Full backend API: auth (register/login/logout/me), menu, reservations, orders, admin stats — all working.
- Menu page with category filters (hibachi, sushi, chinese, appetizers, vegetarian, dessert, buffet).
- Takeaway ordering with cart + checkout; table reservation flow with date/time/guests.
- Admin dashboard with live stats. Organic & earthy design per design_guidelines.json.
- Fixed brute-force lockout (email-keyed + tz-aware datetime) → returns 429 correctly.
- Tested: backend 15/16 pytest → lockout now passing; frontend guest + admin flows 100%.

## Credentials
- Admin: admin@example.com / admin123
- Test user: register fresh, or user@example.com / userpassword123

## Backlog
- **P1**: Whitelist allowed status values (Literal enum) in StatusUpdateSchema.
- **P2**: Migrate `@app.on_event` to FastAPI lifespan; make JWT_SECRET required (no default).
- **P2**: User-facing order/reservation history page; email confirmation on booking.
