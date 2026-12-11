const AppError = require('../utils/AppError');

const REQUEST_TARGETS = ['params', 'query', 'body'];

/**
 * Validate req.params, req.query, and/or req.body against Zod schemas.
 * Accepts either { params?, query?, body? } or a single Zod schema for req.body.
 */
const validate = (schemas) => async (req, res, next) => {
  const targetSchemas =
    schemas && typeof schemas.safeParseAsync === 'function'
      ? { body: schemas }
      : schemas || {};

  const errors = [];

  for (const target of REQUEST_TARGETS) {
    const schema = targetSchemas[target];
    if (!schema) {
      continue;
    }

    const result = await schema.safeParseAsync(req[target]);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push({
          field: issue.path.join('.') || target,
          message: issue.message,
        });
      }
    } else {
      req[target] = result.data;
    }
  }

  if (errors.length > 0) {
    return next(new AppError(400, 'Validation failed', errors));
  }

  return next();
};

module.exports = validate;
