const express = require('express');
const router = express.Router();

// Simple test endpoint without database dependency
router.get('/test-simple', (req, res) => {
  try {
    res.json({ 
      message: 'Simple test works!',
      timestamp: new Date(),
      query: req.query 
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Simple test failed',
      error: error.message 
    });
  }
});

module.exports = router;