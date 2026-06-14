const { createClient } = require('redis');

let redisClient;
let isRedisConnected = false;

const connectRedis = async () => {
  if (redisClient) return redisClient;

  redisClient = createClient({
    url: process.env.REDIS_URL
  });

  redisClient.on('error', (err) => {
    console.error('Redis Client Error', err);
    isRedisConnected = false;
  });

  redisClient.on('connect', () => {
    console.log('Redis Client Connected');
    isRedisConnected = true;
  });

  try {
    await redisClient.connect();
  } catch (err) {
    console.error('Failed to connect to Redis initially', err);
    // Continue running, fail-open behavior will handle disconnected state
  }

  return redisClient;
};

const getRedisClient = () => redisClient;
const isConnected = () => isRedisConnected;

module.exports = { connectRedis, getRedisClient, isConnected };
