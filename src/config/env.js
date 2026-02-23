const dotenv = require('dotenv');

dotenv.config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3001,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshTokenExpiresInDays: Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS) || 7,
  refreshMaxActiveDevices: Number(process.env.REFRESH_MAX_ACTIVE_DEVICES) || 5,
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  logLevel: process.env.LOG_LEVEL || 'info',
  secretsProvider: process.env.SECRETS_PROVIDER || '',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
};

function validateRequiredEnv() {
  const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];
  const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

  if (missingEnvVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  }

  if (config.env === 'production') {
    if (config.jwtSecret === 'troque_este_segredo') {
      throw new Error('Invalid JWT_SECRET for production. Use a secret manager value.');
    }

    if (!config.secretsProvider) {
      throw new Error('SECRETS_PROVIDER is required in production (for example: aws-ssm, vault).');
    }

    if (config.corsOrigins.length === 0) {
      throw new Error('CORS_ORIGINS must be set in production.');
    }
  }
}

module.exports = {
  ...config,
  validateRequiredEnv,
};
