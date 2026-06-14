const { getRedisClient, isConnected } = require('../../config/redis');

/**
 * Sliding Window Log/Counter Algorithm
 * Uses Redis Sorted Sets to track exact timestamps of requests within the window.
 * @param {string} key - Client identifier
 * @param {number} limit - Max requests
 * @param {number} windowSeconds - Time window
 */
const slidingWindow = async (key, limit, windowSeconds) => {
  if (!isConnected()) {
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }

  const client = getRedisClient();
  const redisKey = `rl:sw:${key}`;
  const now = Date.now();
  const windowStart = now - (windowSeconds * 1000);
  const memberId = `${now}-${Math.random().toString(36).substring(2, 9)}`;

  try {
    const multi = client.multi();
    
    // Remove old requests that are outside the current sliding window
    multi.zRemRangeByScore(redisKey, 0, windowStart);
    
    // Count how many requests are in the current window
    multi.zCard(redisKey);
    
    // Add current request timestamp (we'll only keep it if we are under limit, but it's easier to add and rollback or just add first)
    // Actually, safer to check count first before adding, but since we want atomic, we can add it, check count, and if count > limit, remove it.
    // Or we just add it, get the rank/cardinality, and if it's > limit, the request is blocked.
    // But if we add it when blocked, we penalize them further (which is standard for sliding window log).
    multi.zAdd(redisKey, { score: now, value: memberId });
    multi.expire(redisKey, windowSeconds);

    const results = await multi.exec();
    const countBeforeAdd = results[1]; // Result of zCard before we added the new request
    const currentCount = countBeforeAdd + 1;
    
    const allowed = currentCount <= limit;
    const remaining = Math.max(0, limit - currentCount);
    const resetTime = now + (windowSeconds * 1000); // Rough estimate, actually it's when the oldest request expires

    return { allowed, remaining, resetTime };
  } catch (error) {
    console.error('Redis error in slidingWindow:', error);
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }
};

module.exports = slidingWindow;
