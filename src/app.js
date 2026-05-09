require('express-async-errors');

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const hpp = require('hpp');
const swaggerUi = require('swagger-ui-express');

const config = require('./config/environment');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const { apiLimiter } = require('./middlewares/rateLimiter.middleware');
const requestLogger = require('./middlewares/requestLogger.middleware');
const { errorConverter, errorHandler } = require('./middlewares/errorHandler.middleware');
const ApiError = require('./utils/ApiError');

const app = express();

// ─── Security Middleware ──────────────────────────────
app.use(helmet());                           // Secure HTTP headers
app.use(hpp());                              // HTTP Parameter Pollution protection
app.use(cors({
  origin: config.env === 'production'
    ? process.env.ALLOWED_ORIGINS?.split(',')
    : '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Performance Middleware ───────────────────────────
app.use(compression());                      // Gzip compression

// ─── Request Parsing ──────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logging ──────────────────────────────────────────
app.use(requestLogger);

// ─── Rate Limiting ────────────────────────────────────
app.use('/api/', apiLimiter);

// ─── API Documentation ───────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Restaurant API Docs',
}));

// ─── API Routes ───────────────────────────────────────
app.use('/api/v1', routes);

// ─── 404 Handler ──────────────────────────────────────
app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// ─── Error Handling ───────────────────────────────────
app.use(errorConverter);
app.use(errorHandler);

module.exports = app;
