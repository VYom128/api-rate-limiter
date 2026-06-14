const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  route: {
    type: String,
    required: true,
    index: true,
  },
  method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'ALL'],
    default: 'ALL',
  },
  algorithm: {
    type: String,
    enum: ['fixed_window', 'sliding_window', 'token_bucket', 'leaky_bucket'],
    required: true,
  },
  limit: {
    type: Number,
    required: true,
    min: 1,
  },
  windowSeconds: {
    type: Number,
    required: true,
    min: 1,
  },
  keyStrategy: {
    type: String,
    enum: ['IP', 'API_KEY', 'USER_ID'],
    required: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

// Prevent duplicate policy for same route+method
policySchema.index({ route: 1, method: 1 }, { unique: true });

module.exports = mongoose.model('Policy', policySchema);
