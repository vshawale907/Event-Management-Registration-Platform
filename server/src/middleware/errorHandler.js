const { ZodError } = require('zod');
const env = require('../config/env');
const { cleanupRequestUploads } = require('./upload');

const formatZodIssues = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.') || 'root',
    message: issue.message,
  }));

const normalizeError = (err) => {
  if (err instanceof ZodError) {
    return {
      statusCode: 400,
      message: 'Validation failed',
      errors: formatZodIssues(err.issues),
    };
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return {
      statusCode: 400,
      message: 'Invalid JSON payload',
      errors: null,
    };
  }

  if (err.name === 'CastError') {
    return {
      statusCode: 400,
      message: `Invalid ${err.path || 'resource'} identifier`,
      errors: null,
    };
  }

  if (err.name === 'ValidationError' && err.errors) {
    const errors = Object.values(err.errors).map((val) => ({
      field: val.path || 'field',
      message: val.message,
    }));
    return {
      statusCode: 400,
      message: 'Validation failed',
      errors,
    };
  }

  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    const fieldLabel = duplicateFields.join(', ') || 'resource';
    return {
      statusCode: 409,
      message: `Duplicate value for ${fieldLabel}`,
      errors: duplicateFields.map((field) => ({
        field,
        message: `${field} already exists`,
      })),
    };
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return {
      statusCode: 401,
      message: 'Invalid or expired authentication token',
      errors: null,
    };
  }

  if (err.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5MB size limit'
        : err.message || 'File upload error';
    return {
      statusCode: 400,
      message,
      errors: null,
    };
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;
  const message =
    isServerError && env.isProd && !err.isOperational
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return {
    statusCode,
    message,
    errors: err.errors || null,
  };
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  cleanupRequestUploads(req);

  const { statusCode, message, errors } = normalizeError(err);

  if (statusCode >= 500 && !env.isTest) {
    console.error('[Error]', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (errors && (!Array.isArray(errors) || errors.length > 0)) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};

module.exports = errorHandler;
