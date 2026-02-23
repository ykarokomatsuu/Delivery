const jwt = require('jsonwebtoken');

const config = require('../config/env');
const prisma = require('../config/prisma');
const AppError = require('../utils/app-error');

async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid authorization header', 401, 'AUTH_HEADER_INVALID');
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const payload = jwt.verify(token, config.jwtSecret);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
    });

    if (!user) {
      throw new AppError('User not found', 401, 'AUTH_USER_NOT_FOUND');
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    return next(new AppError('Invalid token', 401, 'TOKEN_INVALID'));
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTH_REQUIRED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Access denied', 403, 'FORBIDDEN'));
    }

    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
};
