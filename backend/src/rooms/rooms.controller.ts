import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiDataResponse } from '../swagger/api-responses.js';
import { RoomSchema } from '../swagger/schemas.js';
import { RoomResponse } from './room.types.js';
import { RoomsService } from './rooms.service.js';

@ApiTags('rooms')
@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  // GET /api/rooms — rooms for the booking form
  @Get()
  @ApiOperation({ summary: 'List rooms' })
  @ApiDataResponse(RoomSchema, { description: 'Rooms', isArray: true })
  findAll(): Promise<RoomResponse[]> {
    return this.roomsService.findAll();
  }
}
