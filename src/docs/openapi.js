const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Drinkfy API',
    version: '1.0.0',
    description: 'API backend do sistema de delivery de bebidas Ykaro',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: { type: 'object' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          code: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/readiness': {
      get: {
        summary: 'Readiness check',
        responses: { 200: { description: 'Ready' }, 500: { description: 'Not ready' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register user',
        responses: { 201: { description: 'Created' }, 409: { description: 'Conflict' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login and create tokens',
        responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/auth/refresh': {
      post: {
        summary: 'Rotate access/refresh tokens',
        responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/auth/logout-all': {
      post: {
        summary: 'Revoke all user sessions',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/auth/me': {
      get: {
        summary: 'Current user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/users': {
      get: {
        summary: 'List users (admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'OK' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
        },
      },
    },
  },
};

module.exports = openApiSpec;
