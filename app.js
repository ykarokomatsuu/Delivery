const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const config = require('./src/config/env');
const routes = require('./src/routes');
const requestLogger = require('./src/middlewares/request-logger');
const apiRateLimiter = require('./src/middlewares/rate-limit');
const httpMetrics = require('./src/middlewares/http-metrics');
const { notFound, errorHandler } = require('./src/middlewares/error-handler');

const app = express();

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (config.env !== 'production') {
      return callback(null, true);
    }

    if (config.corsOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('CORS origin not allowed'));
  },
};

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(requestLogger);
app.use(httpMetrics);

app.use('/api/v1', apiRateLimiter, routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
