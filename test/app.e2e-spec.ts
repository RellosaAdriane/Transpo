import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { JwtService } from '@nestjs/jwt';
import { AuthController } from '../src/app.controller.js';
import { AppService } from '../src/app.service.js';
import { JwtGuard } from '../src/auth.js';

describe('Auth HTTP routes (service mocked; database not covered)', () => {
  let app: INestApplication<App>;
  const service = { register: vi.fn(), login: vi.fn(), profile: vi.fn() };
  beforeEach(async () => {
    vi.clearAllMocks();
    service.register.mockResolvedValue({
      id: 1,
      name: 'Demo Rider',
      email: 'rider@example.test',
      role: 'passenger',
    });
    service.login.mockResolvedValue({
      access_token: 'demo-token',
      user: { id: 1 },
    });
    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AppService, useValue: service },
        { provide: JwtGuard, useValue: { canActivate: () => true } },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });
  afterEach(async () => {
    if (app) await app.close();
  });

  it('registers with validated input and returns no password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Demo Rider',
        email: 'rider@example.test',
        password: 'DemoPass123!',
      })
      .expect(201);
    expect(response.body.email).toBe('rider@example.test');
    expect(response.body.passwordHash).toBeUndefined();
  });
  it('rejects invalid registration data', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'A', email: 'bad', password: 'short' })
      .expect(400);
  });
  it('returns a login token with HTTP 200', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'rider@example.test', password: 'DemoPass123!' })
      .expect(200);
    expect(response.body.access_token).toBe('demo-token');
  });
});
