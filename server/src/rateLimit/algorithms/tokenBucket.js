const { getRedisClient, isConnected } = require('../../config/redis');

// Lua script for atomic Token Bucket operation
const luaScript = `
  local key = KEYS[1]
  local limit = tonumber(ARGV[1])
  local windowSeconds = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  
  -- refill rate: tokens per second
  local refillRate = limit / windowSeconds
  
  local bucket = redis.call('HMGET', key, 'tokens', 'lastRefilled')
  local tokens = tonumber(bucket[1])
  local lastRefilled = tonumber(bucket[2])
  
  if tokens == nil then
    -- First time seeing this key, start with full capacity
    tokens = limit
    lastRefilled = now
  else
    -- Refill tokens based on time passed
    local timePassed = now - lastRefilled
    local newTokens = math.floor(timePassed * refillRate)
    
    if newTokens > 0 then
      tokens = math.min(limit, tokens + newTokens)
      lastRefilled = now
    end
  end
  
  local allowed = 0
  if tokens >= 1 then
    tokens = tokens - 1
    allowed = 1
  end
  
  -- Save state
  redis.call('HMSET', key, 'tokens', tokens, 'lastRefilled', lastRefilled)
  redis.call('EXPIRE', key, windowSeconds * 2)
  
  return {allowed, tokens, lastRefilled}
`;

/**
 * Token Bucket Algorithm
 */
const tokenBucket = async (key, limit, windowSeconds) => {
  if (!isConnected()) {
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }

  const client = getRedisClient();
  const redisKey = `rl:tb:${key}`;
  const now = Math.floor(Date.now() / 1000);

  try {
    const result = await client.eval(luaScript, {
      keys: [redisKey],
      arguments: [limit.toString(), windowSeconds.toString(), now.toString()]
    });

    const allowed = result[0] === 1;
    const tokens = result[1];
    
    return { 
      allowed, 
      remaining: tokens, 
      resetTime: Date.now() + (1000 * windowSeconds / limit) // Rough estimate for next token
    };
  } catch (error) {
    console.error('Redis error in tokenBucket:', error);
    return { allowed: true, remaining: 1, resetTime: Date.now() + windowSeconds * 1000 };
  }
};

module.exports = tokenBucket;
