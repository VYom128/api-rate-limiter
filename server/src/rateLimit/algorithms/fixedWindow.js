const { getRedisClient, isConnected } = require('../../config/redis');

/**
 * Fixed Window Counter Algorithm
 * @param {string} key - The unique identifier for the client (IP, API Key)
 * @param {number} limit - Max requests allowed
 * @param {number} windowSeconds - Time window in seconds
 * @returns {Promise<{allowed: boolean, remaining: number, resetTime: number}>}
 */
const fixedWindow = async (key, limit, windowSeconds) => {
  if (!isConnected()) {
    // Fail-open
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }

  const client = getRedisClient();
  const now = Math.floor(Date.now() / 1000);
  const currentWindow = Math.floor(now / windowSeconds);
  const redisKey = `rl:fw:${key}:${currentWindow}`;

  try {
    const multi = client.multi();
    multi.incr(redisKey);
    // If it's the first request, set the expiry
    // To ensure expiry is always set, we can just call expire with windowSeconds
    multi.expire(redisKey, windowSeconds);
    
    const results = await multi.exec();
    const count = results[0]; // the result of INCR

    const allowed = count <= limit;
    const remaining = Math.max(0, limit - count);
    const resetTime = (currentWindow + 1) * windowSeconds * 1000;

    return { allowed, remaining, resetTime };
  } catch (error) {
    console.error('Redis error in fixedWindow:', error);
    // Fail-open
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }
};

module.exports = fixedWindow;
