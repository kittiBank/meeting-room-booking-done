import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OpenAPIObject } from '@nestjs/swagger';
import { AppModule } from '../app.module.js';
import { configureApp } from '../app.setup.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { createSwaggerDocument } from './swagger.js';

type Op = OpenAPIObject['paths'][string]['get'];

describe('OpenAPI document', () => {
  let app: INestApplication;
  let doc: OpenAPIObject;

  beforeAll(async () => {
    // No DB needed: the document is built from route metadata only
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    doc = createSwaggerDocument(app);
  });

  afterAll(async () => {
    await app.close();
  });

  const op = (path: string, method: 'get' | 'post'): NonNullable<Op> => {
    const found = doc.paths[path]?.[method];
    expect(found, `${method.toUpperCase()} ${path}`).toBeDefined();
    return found as NonNullable<Op>;
  };

  it('documents every endpoint under the /api prefix', () => {
    expect(Object.keys(doc.paths).sort()).toEqual([
      '/api/bookings',
      '/api/bookings/{id}/cancel',
      '/api/rooms',
    ]);
    op('/api/rooms', 'get');
    op('/api/bookings', 'get');
    op('/api/bookings', 'post');
    op('/api/bookings/{id}/cancel', 'post');
  });

  it('documents the status codes from api-spec for each endpoint', () => {
    const codes = (path: string, method: 'get' | 'post') =>
      Object.keys(op(path, method).responses).sort();
    expect(codes('/api/rooms', 'get')).toEqual(['200', '500']);
    expect(codes('/api/bookings', 'get')).toEqual(['200', '400', '500']);
    expect(codes('/api/bookings', 'post')).toEqual([
      '201',
      '400',
      '404',
      '409',
      '500',
    ]);
    expect(codes('/api/bookings/{id}/cancel', 'post')).toEqual([
      '200',
      '400',
      '403',
      '404',
      '409',
      '500',
    ]);
  });

  it('wraps success bodies in { data } and exposes cancelCode only on create', () => {
    const schemas = doc.components?.schemas ?? {};
    expect(schemas.Booking).toBeDefined();
    expect(schemas.CreatedBooking).toBeDefined();
    expect(JSON.stringify(schemas.Booking)).not.toContain('cancelCode');
    expect(JSON.stringify(schemas.CreatedBooking)).toContain('cancelCode');

    const created = JSON.stringify(
      op('/api/bookings', 'post').responses['201'],
    );
    expect(created).toContain('"data"');
    expect(created).toContain('#/components/schemas/CreatedBooking');
  });

  it('documents the request body and query parameters', () => {
    const body = doc.components?.schemas?.CreateBookingDto as {
      required?: string[];
    };
    expect(body.required?.sort()).toEqual([
      'bookerName',
      'endTime',
      'roomId',
      'startTime',
    ]);

    const params = op('/api/bookings', 'get').parameters as Array<{
      name: string;
      required?: boolean;
    }>;
    expect(params.find((p) => p.name === 'date')?.required).toBe(true);
    expect(params.find((p) => p.name === 'roomId')?.required).toBe(false);
  });

  it('gives error examples with the api-spec error codes', () => {
    const conflict = JSON.stringify(
      op('/api/bookings', 'post').responses['409'],
    );
    expect(conflict).toContain('BOOKING_CONFLICT');
    const cancel409 = JSON.stringify(
      op('/api/bookings/{id}/cancel', 'post').responses['409'],
    );
    expect(cancel409).toContain('BOOKING_ALREADY_CANCELLED');
  });
});
