import type {
  Booking,
  BookingQuery,
  CreateBookingInput,
  CreatedBooking,
  Room,
} from './types';

/** Contract implemented by the HTTP client (and the in-memory fake in tests). */
export interface BookingApi {
  getRooms(): Promise<Room[]>;
  getBookings(query: BookingQuery): Promise<Booking[]>;
  createBooking(input: CreateBookingInput): Promise<CreatedBooking>;
  cancelBooking(id: number, cancelCode: string): Promise<Booking>;
}
