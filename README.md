# Meeting Room Booking

Book meeting rooms by the hour, see each room's day at a glance, and cancel with a one-time code. No login.

- **Book** a room: room + booker name + start/end time
- **No double booking**: the same room can't overlap (back-to-back like 09:00–10:00 / 10:00–11:00 is fine), checked by the backend → `409`
- **Day view**: 00:00–24:00 timeline per room + list of bookings for the selected date
- **Cancel** with the code shown once after booking (stored as a hash; soft delete)
- Times are stored in UTC and shown in Asia/Bangkok

| Layer | Tech |
|---|---|
| Frontend | React + Vite + TypeScript, Tailwind CSS, TanStack Query |
| Backend | NestJS 12 (ESM), class-validator, Swagger |
| Database | PostgreSQL 17 (Docker Compose) + Prisma 7 |
| Tests | Vitest (unit + e2e), React Testing Library |

```
├── frontend/           # React app        → http://localhost:5173
├── backend/            # NestJS API       → http://localhost:3000/api
├── docs/               # requirements, API spec, data model, plans
└── docker-compose.yml  # Postgres (dev DB + test DB)
```

## How to run

Requires Node 22+ (developed on 24), pnpm (or npm) and Docker.

```bash
# 1. Database (creates meeting_room + meeting_room_test)
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env              # DATABASE_URL, PORT=3000, CORS_ORIGIN
pnpm install
pnpm db:migrate                   # apply migrations
pnpm db:seed                      # 5 rooms
pnpm start:dev                    # http://localhost:3000/api

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env              # VITE_API_URL=/api, VITE_PROXY_TARGET=http://localhost:3000
pnpm install
pnpm dev                          # http://localhost:5173
```

The frontend proxies `/api` to the backend, so open **http://localhost:5173**.
API docs (Swagger): **http://localhost:3000/api/docs**

## Tests

```bash
cd backend
pnpm test                         # unit
cp .env.example .env.test         # then point DATABASE_URL at …/meeting_room_test
pnpm test:e2e                     # e2e against the test DB (migrates it first)
pnpm lint

cd frontend
pnpm test                         # components + logic (in-memory fake API, no backend needed)
pnpm lint
pnpm build
```

## Docs

- [`docs/Requirement.md`](docs/Requirement.md) — requirements + status
- [`docs/api-spec.md`](docs/api-spec.md) — endpoints, request/response, error codes
- [`docs/data-model.md`](docs/data-model.md) — Prisma schema
- [`frontend/README.md`](frontend/README.md), [`backend/README.md`](backend/README.md)

## Screen shot
<img width="800" height="500" alt="image" src="https://github.com/user-attachments/assets/fb5cd601-cb0a-48be-9114-ae73cedba45b" />

