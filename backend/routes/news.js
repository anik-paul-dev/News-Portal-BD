const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const { auth, authorize, optionalAuth } = require('../middleware/auth');
// const multer = require('multer');
// const path = require('path');

const News = require('../models/News');

const router = express.Router();

// Configure multer for file uploads
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, path.join(__dirname, '../uploads/news'));
//   },
//   filename: (req, file, cb) => {
//     cb(null, `${Date.now()}-${file.originalname}`);
//   }
// });

// const upload = multer({
//   storage,
//   limits: {
//     fileSize: 5 * 1024 * 1024 // 5MB limit
//   },
//   fileFilter: (req, file, cb) => {
//     const allowedTypes = /jpeg|jpg|png|gif/;
//     const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
//     const mimetype = allowedTypes.test(file.mimetype);

//     if (mimetype && extname) {
//       return cb(null, true);
//     } else {
//       cb(new Error('Only image files are allowed!'));
//     }
//   }
// });

// Get all news with filtering and pagination
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status = 'published',
      search,
      sortBy = 'publishDate',
      sortOrder = 'desc',
      author,
      isFeatured,
      isTrending,
      isBreaking
    } = req.query;

    const query = { status: 'published', isActive: true };

    // Apply filters
    if (category) query.category = category;
    if (author) query.author = author;
    if (isFeatured === 'true') query.isFeatured = true;
    if (isTrending === 'true') query.isTrending = true;
    if (isBreaking === 'true') query.isBreaking = true;

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const skip = (page - 1) * limit;

    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip(skip);

    const total = await News.countDocuments(query);

    // Get recommended news if user is authenticated
    let recommendedNews = [];
    if (req.user && req.user.preferences.favoriteGenres.length > 0) {
      const recommendedQuery = {
        status: 'published',
        isActive: true,
        category: { $in: req.user.preferences.favoriteGenres },
        _id: { $ne: news.map(n => n._id) }
      };

      recommendedNews = await News.find(recommendedQuery)
        .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
        .sort({ views: -1 })
        .limit(5);
    }

    res.json({
      news,
      recommendedNews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get breaking news
router.get('/breaking', optionalAuth, async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const query = { isBreaking: true, status: 'published', isActive: true };
    
    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ priority: -1, publishDate: -1 })
      .limit(limit * 1);

    res.json({
      news,
      message: 'Breaking news fetched successfully'
    });
  } catch (error) {
    console.error('Get breaking news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get trending news
router.get('/trending', optionalAuth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const query = { isTrending: true, status: 'published', isActive: true };
    
    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ 'statistics.views': -1, publishDate: -1 })
      .limit(limit * 1);

    res.json({
      news,
      message: 'Trending news fetched successfully'
    });
  } catch (error) {
    console.error('Get trending news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get news by category
router.get('/category/:category', optionalAuth, async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const query = { 
      category, 
      status: 'published', 
      isActive: true 
    };

    const skip = (page - 1) * limit;

    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ publishDate: -1 })
      .limit(limit * 1)
      .skip(skip);

    const total = await News.countDocuments(query);

    res.json({
      news,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get news by category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single news article
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const news = await News.findById(req.params.id)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .populate('comments.user', 'username profile.avatar');

    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Increment view count
    news.statistics.views += 1;
    await news.save();

    // Add to user's read history if authenticated
    if (req.user) {
      const user = req.user;
      const existingRead = user.readHistory.find(item => 
        item.article.toString() === news._id.toString()
      );

      if (!existingRead) {
        user.readHistory.push({
          article: news._id,
          readAt: new Date()
        });
        await user.save();
      }
    }

    res.json(news);
  } catch (error) {
    console.error('Get single news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create news article (Reporter and Admin only)
router.post('/', [
  auth,
  authorize('reporter', 'admin'),
  // upload.array('images', 5),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('content').isLength({ min: 100 }).withMessage('Content must be at least 100 characters'),
  body('summary').trim().isLength({ min: 50, max: 300 }).withMessage('Summary must be between 50 and 300 characters'),
  body('category').isIn(['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'international', 'local']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content, summary, category, tags, seo, location, sources } = req.body;

    // Process uploaded images
    const images = req.files ? req.files.map(file => ({
      url: `/uploads/news/${file.filename}`,
      altText: file.originalname,
      caption: ''
    })) : [];

    // Set featured image
    const featuredImage = images.length > 0 ? {
      url: images[0].url,
      altText: images[0].altText,
      caption: images[0].caption
    } : null;

    const news = new News({
      title,
      content,
      summary,
      author: req.user.id,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      images,
      featuredImage,
      seo,
      location,
      sources: sources ? JSON.parse(sources) : [],
      status: req.user.role === 'admin' ? 'published' : 'pending'
    });

    await news.save();

    // Populate author details
    await news.populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType');

    res.status(201).json({
      message: 'News article created successfully',
      news
    });
  } catch (error) {
    console.error('Create news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update news article
router.put('/:id', [
  auth,
  authorize('reporter', 'admin'),
  // upload.array('images', 5),
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('content').optional().isLength({ min: 100 }),
  body('summary').optional().trim().isLength({ min: 50, max: 300 }),
  body('category').optional().isIn(['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'international', 'local'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Check if user is the author or an admin
    if (news.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { title, content, summary, category, tags, status, seo, location, sources } = req.body;

    // Update fields
    if (title) news.title = title;
    if (content) news.content = content;
    if (summary) news.summary = summary;
    if (category) news.category = category;
    if (tags) news.tags = tags.split(',').map(tag => tag.trim());
    if (status) news.status = status;
    if (seo) news.seo = seo;
    if (location) news.location = location;
    if (sources) news.sources = JSON.parse(sources);

    // Process uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: `/uploads/news/${file.filename}`,
        altText: file.originalname,
        caption: ''
      }));

      news.images = [...news.images, ...newImages];
      
      // Update featured image if not set
      if (!news.featuredImage) {
        news.featuredImage = {
          url: newImages[0].url,
          altText: newImages[0].altText,
          caption: newImages[0].caption
        };
      }
    }

    news.lastModified = new Date();
    await news.save();

    // Populate author details
    await news.populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType');

    res.json({
      message: 'News article updated successfully',
      news
    });
  } catch (error) {
    console.error('Update news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete news article
router.delete('/:id', [auth, authorize('reporter', 'admin')], async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Check if user is the author or an admin
    if (news.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    news.isActive = false;
    await news.save();

    res.json({ message: 'News article deleted successfully' });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment to news article
router.post('/:id/comments', [auth, body('content').trim().isLength({ min: 1, max: 1000 })], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    const { content } = req.body;

    news.comments.push({
      user: req.user.id,
      content,
      isApproved: false // Comments need approval
    });

    await news.save();

    // Populate user details for the new comment
    await news.populate('comments.user', 'username profile.avatar');

    res.status(201).json({
      message: 'Comment added successfully',
      comment: news.comments[news.comments.length - 1]
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Like/Unlike news article
router.post('/:id/like', auth, async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Simple like implementation (in production, you'd track individual user likes)
    news.statistics.likes += 1;
    await news.save();

    res.json({
      message: 'News liked successfully',
      likes: news.statistics.likes
    });
  } catch (error) {
    console.error('Like news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;