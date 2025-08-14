const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Test endpoint to debug MongoDB connection and News model
router.get('/debug-news', async (req, res) => {
  try {
    console.log('MongoDB connection state:', mongoose.connection.readyState);
    console.log('MongoDB connection states:', {
      0: 'disconnected',
      1: 'connected', 
      2: 'connecting',
      3: 'disconnecting'
    });
    
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: false,
        message: 'MongoDB not connected',
        connectionState: mongoose.connection.readyState
      });
    }

    // Check if News model exists
    const News = mongoose.model('News');
    console.log('News model loaded successfully');

    // Try to count documents
    const count = await News.countDocuments();
    console.log('Total news documents:', count);

    // Try to find trending news
    const trending = await News.find({ 
      status: 'published', 
      isActive: true,
      isTrending: true 
    }).limit(5);
    
    console.log('Trending news found:', trending.length);

    return res.json({
      success: true,
      connectionState: mongoose.connection.readyState,
      totalNews: count,
      trendingNews: trending.length,
      trendingNewsData: trending
    });

  } catch (error) {
    console.error('Debug endpoint error:', error);
    return res.status(500).json({
      success: false,
      message: 'Debug endpoint error',
      error: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;