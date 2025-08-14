const express = require('express');
const News = require('../models/News');

const router = express.Router();

// Get breaking news (public endpoint)
router.get('/breaking-news', async (req, res) => {
  try {
    const breakingNews = await News.findOne({ 
      isBreaking: true, 
      status: 'published',
      isActive: true
    })
      .sort({ priority: -1, createdAt: -1 })
      .select('title content isBreaking priority createdAt')
      .lean();

    if (!breakingNews) {
      return res.json({
        isActive: false,
        title: '',
        content: '',
        priority: 1
      });
    }

    res.json({
      isActive: true,
      title: breakingNews.title,
      content: breakingNews.content,
      priority: breakingNews.priority || 1,
      createdAt: breakingNews.createdAt,
      linkUrl: `/news/${breakingNews._id}`
    });
  } catch (error) {
    console.error('Get breaking news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;