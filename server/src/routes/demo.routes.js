const express = require('express');
const router = express.Router();

// Wildcard route to handle dynamically created demo endpoints from the Admin Panel
router.all(/.*/, (req, res) => {
  res.json({ 
    message: 'Dynamic endpoint hit successfully!', 
    method: req.method,
    path: req.path,
    timestamp: new Date() 
  });
});

module.exports = router;
