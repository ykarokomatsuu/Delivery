const { sendError } = require('../utils/http-response');

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      return sendError(res, 'Validation failed', 422, {
        code: 'VALIDATION_ERROR',
        issues: result.error.issues,
      });
    }

    req.body = result.data.body;
    req.query = result.data.query;
    req.params = result.data.params;
    return next();
  };
}

module.exports = validate;
