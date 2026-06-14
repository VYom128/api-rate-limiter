const express = require('express');
const router = express.Router();
const Policy = require('../models/Policy');
const ApiKey = require('../models/ApiKey');
const { getRedisClient, isConnected } = require('../config/redis');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// Policies
router.get('/policies', async (req, res) => {
  const policies = await Policy.find().sort({ createdAt: -1 });
  res.json(policies);
});

router.post('/policies', async (req, res) => {
  try {
    const policy = new Policy(req.body);
    await policy.save();
    res.status(201).json(policy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/policies/:id', async (req, res) => {
  try {
    const policy = await Policy.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(policy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/policies/:id', async (req, res) => {
  await Policy.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

// Keys
router.get('/keys', async (req, res) => {
  const keys = await ApiKey.find({}, '-keyHash').sort({ createdAt: -1 });
  res.json(keys);
});

router.post('/keys', async (req, res) => {
  const { name, userId } = req.body;
  const rawKey = crypto.randomBytes(32).toString('hex');
  const keyHash = await bcrypt.hash(rawKey, 10);
  
  const apiKey = new ApiKey({ keyHash, name, userId });
  await apiKey.save();
  
  // Return the raw key ONLY once
  res.status(201).json({ id: apiKey._id, name, userId, rawKey });
});

// Metrics
router.get('/metrics', async (req, res) => {
  if (!isConnected()) {
    return res.status(503).json({ error: 'Redis is not connected' });
  }
  
  const client = getRedisClient();
  const dateKey = new Date().toISOString().split('T')[0];
  const baseKey = `metrics:${dateKey}`;
  
  try {
    const total = await client.hGet(`${baseKey}:total`, 'count') || 0;
    const status = await client.hGetAll(`${baseKey}:status`);
    const algorithm = await client.hGetAll(`${baseKey}:algorithm`);
    
    // Get policy specific metrics
    const policies = await Policy.find();
    const policyMetrics = {};
    for (const p of policies) {
      const pStats = await client.hGetAll(`${baseKey}:policy:${p._id}`);
      if (Object.keys(pStats).length > 0) {
        policyMetrics[p.route] = pStats;
      }
    }
    
    res.json({
      total: parseInt(total),
      allowed: parseInt(status.allowed || 0),
      blocked: parseInt(status.blocked || 0),
      byAlgorithm: algorithm,
      byPolicy: policyMetrics
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
