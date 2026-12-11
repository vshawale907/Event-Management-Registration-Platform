const env = require('../config/env');
const { sendSuccess } = require('../utils/apiResponse');

const getHealth = (req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    environment: env.NODE_ENV,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};

module.exports = { getHealth };
