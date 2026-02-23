const { Router } = require('express');

const config = require('../config/env');
const prisma = require('../config/prisma');
const { sendSuccess } = require('../utils/http-response');
const { getMetrics, metricsContentType } = require('../monitoring/metrics');

const router = Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, { status: 'up' }, 'Service is healthy');
});

router.get('/readiness', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, { status: 'ready' }, 'Service is ready');
  } catch (error) {
    return next(error);
  }
});

router.get('/metrics', async (_req, res, next) => {
  try {
    const metrics = await getMetrics();
    res.set('Content-Type', metricsContentType());
    return res.status(200).send(metrics);
  } catch (error) {
    return next(error);
  }
});

if (config.env === 'test') {
  router.get('/_test/error', (_req, _res, next) => {
    const error = new Error('Synthetic test error');
    error.statusCode = 500;
    error.code = 'TEST_ERROR';
    return next(error);
  });
}

module.exports = router;
