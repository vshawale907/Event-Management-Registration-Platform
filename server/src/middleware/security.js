const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const helmetMiddleware = helmet({
  // Allow cross-origin embedding of uploaded event banners/logos from client app
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl, Postman, health checks) without Origin header
    if (!origin) {
      return callback(null, true);
    }
    if (env.clientOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new AppError(403, `Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.isTest,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

const apiLimiter = createLimiter(
  env.RATE_LIMIT_WINDOW_MS,
  env.RATE_LIMIT_MAX,
  'Too many requests, please try again later.'
);

const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  'Too many authentication attempts, please try again later.'
);

module.exports = {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
  authLimiter,
};
