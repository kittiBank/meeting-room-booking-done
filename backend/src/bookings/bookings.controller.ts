import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { parseIdPipe } from '../common/pipes/parse-id.pipe.js';
import {
  ApiDataResponse,
  ApiErrorResponse,
  ApiValidationError,
} from '../swagger/api-responses.js';
import { BookingSchema, CreatedBookingSchema } from '../swagger/schemas.js';
import { BookingResponse, CreatedBookingResponse } from './booking.types.js';
import { BookingsService } from './bookings.service.js';
import { CancelBookingDto } from './dto/cancel-booking.dto.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { ListBookingsQueryDto } from './dto/list-bookings.query.js';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // GET /api/bookings?date=YYYY-MM-DD[&roomId=] — ACTIVE bookings of a Bangkok day
  @Get()
  @ApiOperation({
    summary: 'List bookings of a day',
    description:
      'ACTIVE bookings that overlap the given Bangkok day, sorted by startTime.',
  })
  @ApiDataResponse(BookingSchema, { description: 'Bookings', isArray: true })
  @ApiValidationError(
    { field: 'date', message: 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD' },
    'Bad date',
  )
  findByDate(@Query() query: ListBookingsQueryDto): Promise<BookingResponse[]> {
    return this.bookingsService.findByDate(query);
  }

  // POST /api/bookings — create; 409 BOOKING_CONFLICT on overlap
  @Post()
  @ApiOperation({
    summary: 'Create a booking',
    description:
      'Returns the booking with a one-time `cancelCode` — store it; it is never shown again.',
  })
  @ApiDataResponse(CreatedBookingSchema, {
    status: HttpStatus.CREATED,
    description: 'Created',
  })
  @ApiValidationError(
    { field: 'endTime', message: 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม' },
    'startTime >= endTime',
  )
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Room does not exist', [
    {
      error: 'ROOM_NOT_FOUND',
      message: 'ไม่พบห้องประชุมที่เลือก',
      summary: 'Unknown roomId',
    },
  ])
  @ApiErrorResponse(HttpStatus.CONFLICT, 'Overlaps another booking', [
    {
      error: 'BOOKING_CONFLICT',
      message: 'ห้องนี้ถูกจองแล้วในช่วงเวลาดังกล่าว',
      summary: 'Time overlaps an ACTIVE booking in the same room',
    },
  ])
  create(@Body() dto: CreateBookingDto): Promise<CreatedBookingResponse> {
    return this.bookingsService.create(dto);
  }

  // POST /api/bookings/:id/cancel — soft-cancel with the cancelCode (404 → 403 → 409)
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel a booking',
    description:
      'Soft delete (status → CANCELLED). Checked in order: not found (404) → wrong code (403) → already cancelled (409).',
  })
  @ApiParam({ name: 'id', type: 'integer', example: 10 })
  @ApiDataResponse(BookingSchema, { description: 'Cancelled booking' })
  @ApiValidationError(
    { field: 'cancelCode', message: 'กรุณากรอกรหัสยกเลิก' },
    'Missing code / bad id',
  )
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'Wrong cancel code', [
    {
      error: 'INVALID_CANCEL_CODE',
      message: 'รหัสยกเลิกไม่ถูกต้อง',
      summary: 'Code does not match',
    },
  ])
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Booking does not exist', [
    {
      error: 'BOOKING_NOT_FOUND',
      message: 'ไม่พบการจอง',
      summary: 'Unknown id',
    },
  ])
  @ApiErrorResponse(HttpStatus.CONFLICT, 'Already cancelled', [
    {
      error: 'BOOKING_ALREADY_CANCELLED',
      message: 'การจองนี้ถูกยกเลิกไปแล้ว',
      summary: 'Cancelled before',
    },
  ])
  cancel(
    @Param('id', parseIdPipe()) id: number,
    @Body() dto: CancelBookingDto,
  ): Promise<BookingResponse> {
    return this.bookingsService.cancel(id, dto);
  }
}
