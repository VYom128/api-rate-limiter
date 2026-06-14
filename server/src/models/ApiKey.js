const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const apiKeySchema = new mongoose.Schema({
  keyHash: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  active: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('ApiKey', apiKeySchema);
