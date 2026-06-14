require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { connectRedis, isConnected } = require('./config/redis');

const rateLimiter = require('./middleware/rateLimiter');
const demoRoutes = require('./routes/demo.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    redis: isConnected() ? 'connected' : 'disconnected',
    timestamp: new Date()
  });
});

// Admin Routes (Not rate limited for demo purposes, or can be)
app.use('/api/admin', adminRoutes);

// Apply global rate limiter middleware for demo routes
app.use('/api', rateLimiter);
app.use('/api', demoRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app; // For testing
