const { observeHttpMetrics } = require('../monitoring/metrics');

function httpMetrics(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const end = process.hrtime.bigint();
    const durationSeconds = Number(end - start) / 1e9;
    observeHttpMetrics(req, res, durationSeconds);
  });

  next();
}

module.exports = httpMetrics;
