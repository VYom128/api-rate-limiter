const Policy = require('../models/Policy');
const fixedWindow = require('../rateLimit/algorithms/fixedWindow');
const slidingWindow = require('../rateLimit/algorithms/slidingWindow');
const tokenBucket = require('../rateLimit/algorithms/tokenBucket');
const leakyBucket = require('../rateLimit/algorithms/leakyBucket');
const { getRedisClient, isConnected } = require('../config/redis');

// In-memory cache for policies to avoid DB query on every request
let policyCache = null;
let cacheTimestamp = 0;
const CACHE_TTL = 30000; // 30 seconds

const getPolicies = async () => {
  if (policyCache && Date.now() - cacheTimestamp < CACHE_TTL) {
    return policyCache;
  }
  const policies = await Policy.find({ enabled: true });
  policyCache = policies;
  cacheTimestamp = Date.now();
  return policies;
};

const matchPolicy = (policies, path, method) => {
  return policies.find(p => {
    // Exact match or prefix match logic (simple implementation)
    const routeMatch = path.startsWith(p.route);
    const methodMatch = p.method === 'ALL' || p.method === method;
    return routeMatch && methodMatch;
  });
};

const extractKey = (req, strategy) => {
  switch (strategy) {
    case 'API_KEY':
      return req.headers['x-api-key'] || req.ip;
    case 'USER_ID':
      // Fallback to IP if user is not authenticated
      return req.headers['x-user-id'] || (req.user && req.user.id) ? (req.headers['x-user-id'] || req.user.id) : req.ip;
    case 'IP':
    default:
      return req.ip;
  }
};

const executeAlgorithm = async (algorithm, key, limit, windowSeconds) => {
  switch (algorithm) {
    case 'fixed_window':
      return fixedWindow(key, limit, windowSeconds);
    case 'sliding_window':
      return slidingWindow(key, limit, windowSeconds);
    case 'token_bucket':
      return tokenBucket(key, limit, windowSeconds);
    case 'leaky_bucket':
      return leakyBucket(key, limit, windowSeconds);
    default:
      return fixedWindow(key, limit, windowSeconds);
  }
};

const logMetric = async (policyId, algorithm, allowed) => {
  if (!isConnected()) return;
  const client = getRedisClient();
  const dateKey = new Date().toISOString().split('T')[0];
  const baseKey = `metrics:${dateKey}`;
  
  try {
    const multi = client.multi();
    multi.hIncrBy(`${baseKey}:total`, 'count', 1);
    multi.hIncrBy(`${baseKey}:status`, allowed ? 'allowed' : 'blocked', 1);
    multi.hIncrBy(`${baseKey}:policy:${policyId}`, allowed ? 'allowed' : 'blocked', 1);
    multi.hIncrBy(`${baseKey}:algorithm`, algorithm, 1);
    await multi.exec();
  } catch (error) {
    console.error('Failed to log metric', error);
  }
};

const rateLimiter = async (req, res, next) => {
  try {
    const policies = await getPolicies();
    console.log(`Loaded ${policies.length} policies from cache/DB.`);
    const currentPath = req.baseUrl + req.path;
    const policy = matchPolicy(policies, currentPath, req.method);
    console.log(`Checking path: ${currentPath}, method: ${req.method}. Found policy: ${policy ? policy.route : 'None'}`);

    if (!policy) {
      return next(); // No policy applied
    }

    const key = extractKey(req, policy.keyStrategy);
    const { allowed, remaining, resetTime } = await executeAlgorithm(
      policy.algorithm, 
      key, 
      policy.limit, 
      policy.windowSeconds
    );

    // Logging metrics
    logMetric(policy._id.toString(), policy.algorithm, allowed);

    res.setHeader('X-RateLimit-Limit', policy.limit);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(resetTime / 1000));

    if (!allowed) {
      const retryAfter = Math.ceil((resetTime - Date.now()) / 1000);
      res.setHeader('Retry-After', Math.max(1, retryAfter));
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'You have exceeded the rate limit for this endpoint.',
        retryAfter: Math.max(1, retryAfter)
      });
    }

    next();
  } catch (error) {
    console.error('Rate Limiter Error:', error);
    // Fail-open strategy
    next();
  }
};

module.exports = rateLimiter;
