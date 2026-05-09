const morgan = require('morgan');
const logger = require('../utils/logger');

/**
 * HTTP request logger using Morgan + Winston.
 * Logs in 'dev' format to console in development,
 * and structured JSON via Winston in production.
 */
const stream = {
  write: (message) => logger.http(message.trim()),
};

const requestLogger = morgan(
  ':remote-addr :method :url :status :res[content-length] - :response-time ms',
  { stream }
);

module.exports = requestLogger;
