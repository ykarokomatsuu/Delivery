const { z } = require('zod');

const authService = require('../services/auth-service');
const { sendSuccess } = require('../utils/http-response');

const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(64),
  }),
  query: z.object({}),
  params: z.object({}),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(64),
    deviceId: z.string().min(3).max(120),
  }),
  query: z.object({}),
  params: z.object({}),
});

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(30),
    deviceId: z.string().min(3).max(120),
  }),
  query: z.object({}),
  params: z.object({}),
});

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body);
    return sendSuccess(res, user, 'User registered successfully', 201);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.login({
      ...req.body,
      userAgent: req.get('user-agent') || null,
      ipAddress: req.ip,
    });

    return sendSuccess(res, data, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const data = await authService.refresh({
      ...req.body,
      userAgent: req.get('user-agent') || null,
      ipAddress: req.ip,
    });

    return sendSuccess(res, data, 'Token refreshed');
  } catch (error) {
    return next(error);
  }
}

async function logoutAll(req, res, next) {
  try {
    const data = await authService.revokeAllSessions(req.user.id);
    return sendSuccess(res, data, 'All sessions revoked');
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.me(req.user.id);
    return sendSuccess(res, user, 'User profile fetched');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logoutAll,
  me,
  schemas: {
    registerSchema,
    loginSchema,
    refreshSchema,
  },
};
