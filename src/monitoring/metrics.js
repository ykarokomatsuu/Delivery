const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5],
  registers: [register],
});

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const httpRequestErrorsTotal = new client.Counter({
  name: 'http_request_errors_total',
  help: 'Total number of HTTP 5xx responses',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

function normalizeRoute(req) {
  if (req.route && req.route.path) {
    const path = typeof req.route.path === 'string' ? req.route.path : req.path;
    return `${req.baseUrl || ''}${path}` || '/';
  }

  return req.baseUrl || req.path || '/';
}

function observeHttpMetrics(req, res, durationSeconds) {
  const route = normalizeRoute(req);
  const labels = {
    method: req.method,
    route,
    status_code: String(res.statusCode),
  };

  httpRequestDurationSeconds.observe(labels, durationSeconds);
  httpRequestsTotal.inc(labels);

  if (res.statusCode >= 500) {
    httpRequestErrorsTotal.inc(labels);
  }
}

async function getMetrics() {
  return register.metrics();
}

function metricsContentType() {
  return register.contentType;
}

module.exports = {
  getMetrics,
  metricsContentType,
  observeHttpMetrics,
};
