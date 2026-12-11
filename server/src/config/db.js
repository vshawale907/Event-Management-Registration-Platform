const os = require('os');
const mongoose = require('mongoose');
const env = require('./env');

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    if (!env.isTest) {
      console.error('[MongoDB] Connection error:', err.message);
    }
  });

  mongoose.connection.on('disconnected', () => {
    if (!env.isTest) {
      console.warn('[MongoDB] Disconnected');
    }
  });
};

const connectDB = async (uri = env.MONGO_URI) => {
  registerConnectionListeners();

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    // Avoid dynamic import('os') inside VM test runners such as Jest
    runtimeAdapters: { os },
  });

  if (!env.isTest) {
    console.log(`[MongoDB] Connected: ${mongoose.connection.name}`);
  }

  return mongoose.connection;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

const getConnectionState = () =>
  READY_STATES[mongoose.connection.readyState] || 'unknown';

module.exports = {
  connectDB,
  disconnectDB,
  getConnectionState,
};
