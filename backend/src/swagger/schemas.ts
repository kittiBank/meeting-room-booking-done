import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import type {
  BookingResponse,
  CreatedBookingResponse,
} from '../bookings/booking.types.js';
import type { ErrorCode } from '../common/errors/error-code.js';
import { BookingStatus } from '../generated/prisma/enums.js';
import type { RoomResponse } from '../rooms/room.types.js';

// Documentation-only classes mirroring the response interfaces
// (`implements` keeps them in sync with what the API really returns).

@ApiSchema({ name: 'Room' })
export class RoomSchema implements RoomResponse {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Room A', maxLength: 100 })
  name: string;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    example: 4,
    description: 'Number of seats',
  })
  capacity: number | null;
}

@ApiSchema({ name: 'Booking' })
export class BookingSchema implements BookingResponse {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({ example: 1 })
  roomId: number;

  @ApiProperty({ example: 'Bank', maxLength: 100 })
  bookerName: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    example: '2026-12-09T02:00:00.000Z',
    description: 'UTC; inclusive',
  })
  startTime: Date;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    example: '2026-12-09T03:00:00.000Z',
    description: 'UTC; exclusive (back-to-back bookings are allowed)',
  })
  endTime: Date;

  @ApiProperty({
    enum: BookingStatus,
    enumName: 'BookingStatus',
    example: BookingStatus.ACTIVE,
  })
  status: BookingStatus;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    nullable: true,
    example: null,
  })
  cancelledAt: Date | null;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    example: '2026-12-09T01:00:00.000Z',
  })
  createdAt: Date;
}

@ApiSchema({ name: 'CreatedBooking' })
export class CreatedBookingSchema
  extends BookingSchema
  implements CreatedBookingResponse
{
  @ApiProperty({
    example: 'K7Q2-M9XA',
    description:
      'One-time code needed to cancel. Returned only here — the server stores just a hash.',
  })
  cancelCode: string;
}

@ApiSchema({ name: 'ErrorDetail' })
export class ErrorDetailSchema {
  @ApiProperty({ example: 'endTime' })
  field: string;

  @ApiProperty({ example: 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม' })
  message: string;
}

@ApiSchema({ name: 'ErrorResponse' })
export class ErrorResponseSchema {
  @ApiProperty({ example: 409 })
  statusCode: number;

  @ApiProperty({
    enum: [
      'VALIDATION_ERROR',
      'INVALID_CANCEL_CODE',
      'ROOM_NOT_FOUND',
      'BOOKING_NOT_FOUND',
      'BOOKING_CONFLICT',
      'BOOKING_ALREADY_CANCELLED',
      'NOT_FOUND',
      'INTERNAL_ERROR',
    ] satisfies ErrorCode[],
    enumName: 'ErrorCode',
    example: 'BOOKING_CONFLICT',
  })
  error: ErrorCode;

  @ApiProperty({ example: 'ห้องนี้ถูกจองแล้วในช่วงเวลาดังกล่าว' })
  message: string;

  @ApiPropertyOptional({
    type: [ErrorDetailSchema],
    description: 'Only for VALIDATION_ERROR',
  })
  details?: ErrorDetailSchema[];
}
