const request = require('supertest');

const app = require('../app');

describe('Error scenarios', () => {
  it('returns 422 for invalid register payload', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'invalid-email',
      password: '123',
    });

    expect(response.status).toBe(422);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 401 when /auth/me is called without token', async () => {
    const response = await request(app).get('/api/v1/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('AUTH_HEADER_INVALID');
  });

  it('returns 404 for unknown routes', async () => {
    const response = await request(app).get('/api/v1/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('ROUTE_NOT_FOUND');
  });

  it('returns 500 on synthetic test error route', async () => {
    const response = await request(app).get('/api/v1/_test/error');

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('TEST_ERROR');
  });

  it('returns 429 when rate limit is exceeded', async () => {
    let throttledResponse = null;

    for (let i = 0; i < 120; i += 1) {
      const response = await request(app).get('/api/v1/health');
      if (response.status === 429) {
        throttledResponse = response;
        break;
      }
    }

    expect(throttledResponse).not.toBeNull();
    expect(throttledResponse.status).toBe(429);
  });
});
