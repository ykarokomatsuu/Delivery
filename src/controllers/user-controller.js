const { z } = require('zod');

const userService = require('../services/user-service');
const { sendSuccess } = require('../utils/http-response');

const listUsersSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

async function listUsers(req, res, next) {
  try {
    const data = await userService.listUsers({
      page: req.query.page,
      limit: req.query.limit,
    });

    return sendSuccess(res, data, 'Users fetched successfully');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listUsers,
  schemas: {
    listUsersSchema,
  },
};
