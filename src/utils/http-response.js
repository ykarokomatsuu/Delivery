function sendSuccess(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function sendError(res, message = 'Internal server error', statusCode = 500, details) {
  const payload = {
    success: false,
    message,
  };

  if (details?.code) {
    payload.code = details.code;
  }

  if (details?.issues) {
    payload.issues = details.issues;
  }

  if (details?.meta) {
    payload.meta = details.meta;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendError,
};
