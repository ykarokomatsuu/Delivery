require('dotenv').config();

const hasTestDatabase =
  process.env.RUN_INTEGRATION_TESTS === 'true' && Boolean(process.env.TEST_DATABASE_URL);

if (hasTestDatabase) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}

const request = require('supertest');

const prisma = require('../../src/config/prisma');
const app = require('../../app');

const describeIfDb = hasTestDatabase ? describe : describe.skip;

describeIfDb('Auth integration', () => {
  const userPayload = {
    name: 'Integration User',
    email: 'integration@example.com',
    password: '12345678Aa',
    deviceId: 'integration-device-01',
  };

  beforeAll(async () => {
    await prisma.$connect();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany({ where: { email: userPayload.email } });
  });

  afterAll(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany({ where: { email: userPayload.email } });
    await prisma.$disconnect();
  });

  it('registers, logs in, refreshes and revokes sessions', async () => {
    const register = await request(app).post('/api/v1/auth/register').send(userPayload);
    expect(register.status).toBe(201);

    const login = await request(app).post('/api/v1/auth/login').send({
      email: userPayload.email,
      password: userPayload.password,
      deviceId: userPayload.deviceId,
    });

    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeDefined();
    expect(login.body.data.refreshToken).toBeDefined();

    const refresh = await request(app).post('/api/v1/auth/refresh').send({
      refreshToken: login.body.data.refreshToken,
      deviceId: userPayload.deviceId,
    });

    expect(refresh.status).toBe(200);
    expect(refresh.body.data.accessToken).toBeDefined();

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${refresh.body.data.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(userPayload.email);

    const logoutAll = await request(app)
      .post('/api/v1/auth/logout-all')
      .set('Authorization', `Bearer ${refresh.body.data.accessToken}`);

    expect(logoutAll.status).toBe(200);
    expect(logoutAll.body.data.revokedSessions).toBeGreaterThanOrEqual(1);
  });
});
