require('dotenv').config();
const mongoose = require('mongoose');
const Policy = require('./src/models/Policy');

const seedData = [
  {
    name: 'Public News API',
    description: 'A basic public endpoint. Uses a simple fixed window of 10 seconds. Great for basic protection against casual scraping.',
    route: '/api/public',
    method: 'GET',
    algorithm: 'fixed_window',
    limit: 10,
    windowSeconds: 10,
    keyStrategy: 'IP',
    enabled: true
  },
  {
    name: 'Login API',
    description: 'Protects against brute force credential stuffing. The sliding window smooths out bursts of traffic better than a fixed window.',
    route: '/api/login',
    method: 'POST',
    algorithm: 'sliding_window',
    limit: 5,
    windowSeconds: 10,
    keyStrategy: 'IP',
    enabled: true
  },
  {
    name: 'Payment API',
    description: 'A critical financial endpoint. Needs strict but flexible protection. Users get 3 tokens, and they refill at a steady rate.',
    route: '/api/payment',
    method: 'POST',
    algorithm: 'token_bucket',
    limit: 3,
    windowSeconds: 15,
    keyStrategy: 'IP',
    enabled: true
  },
  {
    name: 'File Upload API',
    description: 'Heavy file uploads. Requests are queued and processed at a steady rate to prevent server overload.',
    route: '/api/upload',
    method: 'POST',
    algorithm: 'leaky_bucket',
    limit: 2,
    windowSeconds: 10,
    keyStrategy: 'IP',
    enabled: true
  },
  {
    name: 'Search API',
    description: 'High-volume search endpoint with a generous rate limit. Perfect for auto-complete inputs.',
    route: '/api/search',
    method: 'GET',
    algorithm: 'fixed_window',
    limit: 20,
    windowSeconds: 10,
    keyStrategy: 'IP',
    enabled: true
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ratelimiter');
    console.log('Connected to MongoDB');
    
    // Clear existing
    await Policy.deleteMany({});
    
    // Insert new
    await Policy.insertMany(seedData);
    console.log('Seeded rate limiting policies successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exit(1);
  }
};

seed();
