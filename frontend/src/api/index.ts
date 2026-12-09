import type { BookingApi } from './booking-api';
import { createHttpApi } from './http-api';

/** The real BE at VITE_API_URL (dev/preview: Vite proxies /api → BE). */
export function createApi(): BookingApi {
  return createHttpApi(import.meta.env.VITE_API_URL ?? '/api');
}
