# Frontend — Meeting Room Booking

React + Vite + TypeScript · TanStack Query · Vitest + React Testing Library · oxlint + Prettier

```bash
cp .env.example .env   # first time
npm install
npm run dev            # http://localhost:5173
npm test               # vitest
npm run lint           # oxlint
npm run build          # tsc -b + vite build
```

## API
FE เรียก BE จริงเสมอที่ `VITE_API_URL` (default `/api`) — Vite proxy `/api` → `VITE_PROXY_TARGET` (default `http://localhost:3000`) ทั้ง `dev` และ `preview`

รัน BE ก่อน: `cd ../backend && npm run start:dev` (Postgres จาก `docker compose up -d`) · API docs: http://localhost:3000/api/docs

Tests ใช้ in-memory fake (`src/test/fake-api.ts`) ที่ทำตาม contract เดียวกัน — ไม่ต้องรัน BE

## Structure
```
src/
├── api/          # types, ApiError, BookingApi contract, http-api, ApiProvider
├── hooks/        # TanStack Query hooks (useRooms, useBookings, useCreateBooking, useCancelBooking)
├── lib/          # date (Bangkok ↔ UTC), form validation, error → Thai message
├── components/   # BookingForm, BookingList, BookingFilters, CancelDialog, CancelCodeNotice, Field
├── test/         # setup, render helper, fixtures, fake-api (in-memory BookingApi for tests)
└── App.tsx
```
