const request = require('supertest');

const app = require('../app');

describe('Monitoring Routes', () => {
  it('should return health status', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Service is healthy',
      data: { status: 'up' },
    });
  });

  it('should expose metrics', async () => {
    const response = await request(app).get('/api/v1/metrics');

    expect(response.status).toBe(200);
    expect(response.text).toContain('process_cpu_user_seconds_total');
  });

  it('should expose docs endpoint', async () => {
    const response = await request(app).get('/api/v1/openapi.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
  });
});
