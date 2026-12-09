# Implementation Plan — Frontend (React)

เริ่มได้หลัง BE Phase 2 (รู้ response format แล้ว) · ติ๊ก `[x]` เมื่อเสร็จ + อัปเดต `docs/Requirement.md`

> **สถานะ:** Phase 0–4 ทำเสร็จโดยใช้ **mock API** (in-memory, `src/api/mock/`) ที่ทำตาม contract ใน `docs/api-spec.md`
> เชื่อม BE จริงแล้ว — ลบ mock ออกจากแอป (ย้าย in-memory fake ไปใช้เฉพาะใน tests: `src/test/fake-api.ts`)

## Phase 0 — Setup (NF-01)
- [x] `npm create vite` (React + TS) + TypeScript strict + oxlint/Prettier (ใช้ oxlint ตาม template + ให้ตรงกับ BE)
- [x] Vitest + React Testing Library
- [x] `.env` → `VITE_API_URL`, `VITE_USE_MOCK`, dev proxy `/api` → BE (`VITE_PROXY_TARGET`)

## Phase 1 — API Layer (NF-04)
- [x] Types: `Room`, `Booking`, `ApiError` ตาม `docs/api-spec.md`
- [x] API client (fetch wrapper): unwrap `{ data }`, throw `ApiError` เมื่อ error
- [x] Mock API (in-memory) implement `BookingApi` เดียวกัน: validation 400, overlap 409, cancel 403/409, 404, soft delete
- [x] Data fetching ด้วย TanStack Query (`useRooms`, `useBookings(date, roomId)`, `useCreateBooking`, `useCancelBooking`)
- [x] Date helper: แปลงเวลาไทย ↔ UTC ISO (BR-05) + unit test

## Phase 2 — Booking List by Date (FR-04)
- [x] Date picker (default = วันนี้) + filter ห้อง (optional)
- [x] ตารางรายการจอง: ห้อง, ผู้จอง, เริ่ม–สิ้นสุด (เวลาไทย) เรียงตามเวลา
- [x] Loading / Empty / Error state
- [x] test: แสดงรายการ, empty state

## Phase 3 — Booking Form (FR-01, FR-02)
- [x] Form: เลือกห้อง (จาก `GET /rooms`), ชื่อผู้จอง, วันที่, เวลาเริ่ม, เวลาสิ้นสุด
- [x] Client validation: required, ชื่อ ≤ 100, `start < end`
- [x] Submit → `POST /bookings` → สำเร็จ: แสดง `cancelCode` ชัดๆ + ปุ่ม copy + เตือนว่าแสดงครั้งเดียว, เคลียร์ฟอร์ม + refetch รายการวันนั้น
- [x] test: validation, submit สำเร็จ

## Phase 3.5 — Cancel Booking (FR-05)
- [x] ปุ่ม "ยกเลิก" ในแต่ละแถวของรายการ → dialog กรอก `cancelCode`
- [x] Submit → `POST /bookings/:id/cancel` → สำเร็จ: ปิด dialog + refetch
- [x] test: ยกเลิกสำเร็จ, รหัสผิด

## Phase 4 — Error Handling (FR-03, NF-06)
- [x] 409 `BOOKING_CONFLICT` → ข้อความ "ห้องนี้ถูกจองแล้วในช่วงเวลาดังกล่าว"
- [x] 403 `INVALID_CANCEL_CODE` → "รหัสยกเลิกไม่ถูกต้อง"
- [x] 409 `BOOKING_ALREADY_CANCELLED` → "การจองนี้ถูกยกเลิกไปแล้ว" + refetch
- [x] 400 → แสดง `details` ใต้ฟิลด์ที่เกี่ยวข้อง
- [x] 404 / 500 → แสดงข้อความทั่วไป
- [x] test: แสดง error แต่ละ status

## Phase 5 — Wrap-up
- [x] ทดสอบ flow จริงกับ BE (DB test): จอง → เห็นในรายการ → จองซ้ำ → 409 → ยกเลิกด้วยรหัสผิด → 403 → รหัสถูก → หายจากรายการ → จองช่วงเดิมได้
- [x] แอปใช้ BE จริงเท่านั้น (ลบ mock, ข้อมูลตัวอย่าง, `VITE_USE_MOCK`), proxy `/api` ทั้ง `dev` และ `preview`; ต่อ BE ไม่ได้ → แสดง "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้"
- [x] test + lint ผ่านทั้งหมด

## Phase 6 — UI/UX polish (Tailwind)
- [x] ย้าย styling ไป Tailwind CSS v4 (`@tailwindcss/vite`), ลบ CSS แบบ class เดิม; primitives ใน `src/components/ui/`
- [x] Day timeline: แสดงทั้งวัน 00:00–24:00, ห้องละ 1 แถว + เส้นเวลาปัจจุบัน; จอแคบเลื่อนแนวนอนได้ (ชื่อห้องตรึงซ้าย, เปิดมาที่ช่วงเวลาทำงาน/เวลาปัจจุบัน)
- [x] Layout เต็มความกว้างจอ
- [x] Date navigation: ก่อนหน้า / ถัดไป / วันนี้, ชื่อวันภาษาไทย
- [x] Form: ปุ่มลัดระยะเวลา (30 นาที / 1 / 1.5 / 2 ชม.) ตั้งเวลาสิ้นสุดจากเวลาเริ่ม
- [x] การ์ดรหัสยกเลิกแบบตั๋ว, dialog ยกเลิกแสดงสรุปการจอง, skeleton loading, empty state
- [x] ข้อมูลในตารางรายการจองแสดงเป็นสีดำทุกแถว (รวมการจองที่ผ่านไปแล้ว)
- [x] Time picker แทน `<input type="time">`: คอลัมน์ ชม. (00–23) + นาที (ทีละ 10: 00/10/…/50), พิมพ์เองได้ (`930` → `09:30`), ↑↓ ทีละ 10 นาที, Esc ปิด
  - เวลาสิ้นสุด: ชม./นาทีที่ไม่เกินเวลาเริ่มถูก disable + แสดงระยะเวลา; นาทีที่ห้องนั้นถูกจองแล้วมีจุดแดง "ไม่ว่าง" (ยังเลือกได้ — BE ตัดสิน)
  - validate รูปแบบเวลา HH:mm ฝั่ง FE
- [x] Dialog ยกเลิก: validate รหัส 8 หลัก (`XXXX-XXXX`, A–Z/0–9) ก่อนยิง API, จัดรูปแบบอัตโนมัติขณะพิมพ์ (ตัวใหญ่ + ขีดกลาง), ตัวนับ `n/8`
- [x] test: date-ui helpers, ปุ่มลัดระยะเวลา, BookingFilters, TimePicker, time helpers, cancel-code helpers
