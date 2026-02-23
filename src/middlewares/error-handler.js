const AppError = require('../utils/app-error');
const { sendError } = require('../utils/http-response');

function notFound(req, res, next) {
  const error = new AppError(
    `Route not found: ${req.method} ${req.originalUrl}`,
    404,
    'ROUTE_NOT_FOUND'
  );
  next(error);
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  if (req.log) {
    req.log.error({ err, statusCode, code }, 'Request failed');
  }

  return sendError(res, err.message || 'Internal server error', statusCode, {
    code,
    meta: err.details,
  });
}

module.exports = {
  notFound,
  errorHandler,
};
