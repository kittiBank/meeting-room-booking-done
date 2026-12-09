import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { ErrorResponseSchema } from './schemas.js';

/** Served at /api/docs (UI) and /api/docs-json (OpenAPI JSON). */
export const SWAGGER_PATH = 'docs';

export function buildSwaggerConfig(): Omit<OpenAPIObject, 'paths'> {
  return new DocumentBuilder()
    .setTitle('Meeting Room Booking API')
    .setDescription(
      [
        'Book meeting rooms, list a day’s bookings and cancel with a one-time code.',
        '',
        '- All times are ISO 8601 **UTC**; `date` query is a calendar day in **Asia/Bangkok**.',
        '- Success bodies are wrapped as `{ "data": ... }`; errors use `ErrorResponse`.',
        '- Overlap rule (same room, ACTIVE only): `newStart < existingEnd AND newEnd > existingStart` — back-to-back is allowed.',
        '- No login: cancelling requires the `cancelCode` returned once by `POST /bookings`.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addTag('rooms', 'Seeded meeting rooms (read-only)')
    .addTag('bookings', 'Create, list and cancel bookings')
    .addGlobalResponse({
      status: 500,
      description: 'Unexpected error (INTERNAL_ERROR)',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' },
          example: {
            statusCode: 500,
            error: 'INTERNAL_ERROR',
            message: 'เกิดข้อผิดพลาดภายในระบบ',
          },
        },
      },
    })
    .build();
}

export function createSwaggerDocument(app: INestApplication): OpenAPIObject {
  return SwaggerModule.createDocument(app, buildSwaggerConfig(), {
    extraModels: [ErrorResponseSchema],
  });
}

/** Mounts Swagger UI + JSON. Not exposed in production (docs are public by design). */
export function setupSwagger(app: INestApplication): void {
  if (process.env.NODE_ENV === 'production') return;
  SwaggerModule.setup(SWAGGER_PATH, app, () => createSwaggerDocument(app), {
    useGlobalPrefix: true,
    customSiteTitle: 'Meeting Room Booking API',
    swaggerOptions: { tryItOutEnabled: true },
  });
}
