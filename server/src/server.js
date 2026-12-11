const http = require('http');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

let server;
let isShuttingDown = false;

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.log(`[Server] Received ${signal}. Closing gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error('[Server] Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await disconnectDB();
    clearTimeout(forceExitTimer);
    console.log('[Server] Shutdown complete.');
    process.exit(exitCode);
  } catch (err) {
    clearTimeout(forceExitTimer);
    console.error('[Server] Error during shutdown:', err);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    await connectDB();

    server = http.createServer(app);
    server.listen(env.PORT, () => {
      console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('unhandledRejection', (err) => {
  console.error('[Server] Unhandled rejection:', err);
  shutdown('unhandledRejection', 1);
});

startServer();
