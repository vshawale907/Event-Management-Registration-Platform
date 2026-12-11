const express = require('express');
const {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
} = require('./middleware/security');
const { sanitizeRequest } = require('./middleware/sanitize');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.set('trust proxy', 1);

app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use('/api', apiLimiter);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeRequest);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
