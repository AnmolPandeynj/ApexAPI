const app = require('./app');
const config = require('./config/environment');
const { connectDB } = require('./models');
const logger = require('./utils/logger');

const startServer = async () => {
  try {
    // ─── Connect to Database ────────────────────────────
    await connectDB();

    // ─── Start Express Server ───────────────────────────
    const server = app.listen(config.port, () => {
      logger.info(`🚀 Server running on port ${config.port} in ${config.env} mode`);
      logger.info(`📖 API Docs available at http://localhost:${config.port}/api-docs`);
      logger.info(`❤️  Health check at http://localhost:${config.port}/api/v1/health`);
    });

    // ─── Graceful Shutdown ──────────────────────────────
    const gracefulShutdown = (signal) => {
      logger.info(`\n${signal} received. Shutting down gracefully...`);
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // ─── Unhandled Rejection / Exception ────────────────
    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection:', reason);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
