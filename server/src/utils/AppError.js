class AppError extends Error {
  /**
   * Create a structured operational error for the central error handler.
   * @param {number} statusCode HTTP status code
   * @param {string} message Human-readable error message
   * @param {Array<object>|object|null} [errors] Optional validation or field errors
   */
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
