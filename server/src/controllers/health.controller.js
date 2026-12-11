const env = require('../config/env');
const { getConnectionState } = require('../config/db');
const { sendSuccess } = require('../utils/apiResponse');

const getHealth = (req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    environment: env.NODE_ENV,
    database: getConnectionState(),
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};

module.exports = { getHealth };
