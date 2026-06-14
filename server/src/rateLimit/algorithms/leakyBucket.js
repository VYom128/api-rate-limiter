const { getRedisClient, isConnected } = require('../../config/redis');

// Lua script for atomic Leaky Bucket operation
const luaScript = `
  local key = KEYS[1]
  local capacity = tonumber(ARGV[1])
  local windowSeconds = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  
  -- leak rate: drops per second
  local leakRate = capacity / windowSeconds
  
  local bucket = redis.call('HMGET', key, 'water', 'lastUpdated')
  local water = tonumber(bucket[1])
  local lastUpdated = tonumber(bucket[2])
  
  if water == nil then
    water = 0
    lastUpdated = now
  else
    -- Leak water based on time passed
    local timePassed = now - lastUpdated
    local leakedWater = math.floor(timePassed * leakRate)
    
    if leakedWater > 0 then
      water = math.max(0, water - leakedWater)
      lastUpdated = now
    end
  end
  
  local allowed = 0
  if water < capacity then
    water = water + 1
    allowed = 1
  end
  
  -- Save state
  redis.call('HMSET', key, 'water', water, 'lastUpdated', lastUpdated)
  redis.call('EXPIRE', key, windowSeconds * 2)
  
  return {allowed, capacity - water, lastUpdated}
`;

/**
 * Leaky Bucket Algorithm
 */
const leakyBucket = async (key, limit, windowSeconds) => {
  if (!isConnected()) {
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }

  const client = getRedisClient();
  const redisKey = `rl:lb:${key}`;
  const now = Math.floor(Date.now() / 1000);

  try {
    const result = await client.eval(luaScript, {
      keys: [redisKey],
      arguments: [limit.toString(), windowSeconds.toString(), now.toString()]
    });

    const allowed = result[0] === 1;
    const remaining = result[1];
    
    return { 
      allowed, 
      remaining, 
      resetTime: Date.now() + (1000 * windowSeconds / limit)
    };
  } catch (error) {
    console.error('Redis error in leakyBucket:', error);
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }
};

module.exports = leakyBucket;
