const http = require('http');
const env = require('./config/env');
const app = require('./app');

const server = http.createServer(app);

server.listen(env.PORT, () => {
  console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
});

module.exports = server;
