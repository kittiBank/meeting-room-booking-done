import { applyDecorators, HttpStatus, Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import type { ErrorCode, ErrorDetail } from '../common/errors/error-code.js';
import { ErrorResponseSchema } from './schemas.js';

/** Success response wrapped in the global `{ data: T }` envelope (ResponseInterceptor). */
export function ApiDataResponse(
  model: Type,
  options: { status?: HttpStatus; description: string; isArray?: boolean },
): MethodDecorator {
  const ref = { $ref: getSchemaPath(model) };
  return applyDecorators(
    ApiExtraModels(model),
    ApiResponse({
      status: options.status ?? HttpStatus.OK,
      description: options.description,
      schema: {
        type: 'object',
        required: ['data'],
        properties: {
          data: options.isArray ? { type: 'array', items: ref } : ref,
        },
      },
    }),
  );
}

export interface ErrorExample {
  error: ErrorCode;
  message: string;
  details?: ErrorDetail[];
  /** Shown in the Swagger UI example dropdown */
  summary: string;
}

/** One status code with one or more api-spec error examples. */
export function ApiErrorResponse(
  status: HttpStatus,
  description: string,
  examples: ErrorExample[],
): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(ErrorResponseSchema),
    ApiResponse({
      status,
      description,
      content: {
        'application/json': {
          schema: { $ref: getSchemaPath(ErrorResponseSchema) },
          examples: Object.fromEntries(
            examples.map(({ summary, ...body }) => [
              body.error,
              { summary, value: { statusCode: status, ...body } },
            ]),
          ),
        },
      },
    }),
  );
}

/** Common 400 for invalid input, with a typical field-level detail. */
export const ApiValidationError = (
  detail: ErrorDetail,
  summary = 'Invalid input',
): MethodDecorator =>
  ApiErrorResponse(HttpStatus.BAD_REQUEST, 'Invalid input (VALIDATION_ERROR)', [
    {
      error: 'VALIDATION_ERROR',
      message: 'ข้อมูลไม่ถูกต้อง',
      details: [detail],
      summary,
    },
  ]);
