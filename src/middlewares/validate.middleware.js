const ApiError = require('../utils/ApiError');

/**
 * Validate request data against a Joi schema.
 *
 * @param {import('joi').ObjectSchema} schema - Joi validation schema
 * @param {'body' | 'query' | 'params'} source - Request property to validate
 * @returns {Function} Express middleware
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));

      return next(
        new ApiError(400, 'Validation Error', true, JSON.stringify({ errors }))
      );
    }

    // Replace req[source] with validated & sanitized values
    req[source] = value;
    next();
  };
};

module.exports = validate;
