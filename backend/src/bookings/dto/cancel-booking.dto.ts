import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDefined, IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Shape check only — whether the code is correct is verified in the service. */
export class CancelBookingDto {
  @ApiProperty({
    example: 'K7Q2-M9XA',
    maxLength: 50,
    description: 'Code from POST /bookings; case-insensitive',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsDefined({ message: 'กรุณากรอกรหัสยกเลิก' })
  @IsString({ message: 'cancelCode ต้องเป็นข้อความ' })
  @IsNotEmpty({ message: 'กรุณากรอกรหัสยกเลิก' })
  @MaxLength(50, { message: 'cancelCode ยาวเกินไป' })
  cancelCode: string;
}
