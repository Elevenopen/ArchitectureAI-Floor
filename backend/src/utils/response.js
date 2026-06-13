const successResponse = (data, message = 'Success', code = 'SUCCESS') => {
  return {
    code,
    message,
    data,
    timestamp: new Date().toISOString()
  };
};

const errorResponse = (message, code = 'ERROR', statusCode = 500) => {
  const error = new Error(message);
  error.code = code;
  error.statusCode = statusCode;
  return error;
};

const paginatedResponse = (data, total, page, pageSize) => {
  return {
    code: 'SUCCESS',
    message: 'Success',
    data,
    pagination: {
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    },
    timestamp: new Date().toISOString()
  };
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse
};
