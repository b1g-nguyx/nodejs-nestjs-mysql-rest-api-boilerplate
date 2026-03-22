/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module.js';
import { INJECTION_TOKENS } from '../../src/core/constants/injection-tokens.js';
import { MockPasswordHasher } from '../mocks/mock-password-hasher.js';
import { ApiHttpStatus } from '../../src/shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../src/shared/enums/api-message.enum.js';
import { ApiMessageSuccess } from '../../src/shared/enums/api-message.enum.js';

describe('Auth & User E2E', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(INJECTION_TOKENS.PASSWORD_HASHER)
      .useClass(MockPasswordHasher)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  let accessToken: string;

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          password: 'StrongPass1',
        })
        .expect(ApiHttpStatus.CREATED)
        .then((res) => {
          expect(res.body.message).toBe(ApiMessageSuccess.SUCCESSFUL);
          expect(res.body.data.accessToken).toBeDefined();
          expect(res.body.data.refreshToken).toBeDefined();
          accessToken = res.body.data.accessToken;
        });
    });

    it('should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: 'invalid',
          password: 'StrongPass1',
        })
        .expect(ApiHttpStatus.BAD_REQUEST)
        .then((res) => {
          expect(res.body.message).toContain('email must be an email');
        });
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'StrongPass1',
        })
        .expect(ApiHttpStatus.OK)
        .then((res) => {
          expect(res.body.message).toBe(ApiMessageSuccess.SUCCESSFUL);
          expect(res.body.data.accessToken).toBeDefined();
          accessToken = res.body.data.accessToken;
        });
    });

    it('should fail with wrong password', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'WrongPass1',
        })
        .expect(ApiHttpStatus.UNAUTHORIZED)
        .then((res) => {
          expect(res.body.message).toBe(ApiMessageFail.INVALID_CREDENTIALS);
        });
    });
  });

  describe('GET /api/v1/users', () => {
    it('should return 401 without token', () => {
      return request(app.getHttpServer()).get('/api/v1/users').expect(ApiHttpStatus.UNAUTHORIZED);
    });

    it('should return users with valid token', () => {
      return request(app.getHttpServer())
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(ApiHttpStatus.OK)
        .then((res) => {
          expect(res.body.message).toBe(ApiMessageSuccess.SUCCESSFUL);
          expect(res.body.data).toBeInstanceOf(Array);
        });
    });
  });
});
