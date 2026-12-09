import type { ReactNode } from 'react';
import type { BookingApi } from './booking-api';
import { ApiContext } from './use-api';

/** Injects the API implementation (HTTP in the app) — tests pass an in-memory fake. */
export function ApiProvider({
  api,
  children,
}: {
  api: BookingApi;
  children: ReactNode;
}) {
  return <ApiContext value={api}>{children}</ApiContext>;
}
