const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const News = require('../models/News');
const Advertisement = require('../models/Advertisement');
const { auth, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// User Dashboard
router.get('/dashboard', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's reading statistics
    const readArticles = req.user.readHistory.length;
    const savedArticles = req.user.savedArticles.length;

    // Get recommended news based on user preferences
    let recommendedNews = [];
    if (req.user.preferences.favoriteGenres.length > 0) {
      recommendedNews = await News.find({
        status: 'published',
        isActive: true,
        category: { $in: req.user.preferences.favoriteGenres }
      })
        .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
        .sort({ publishDate: -1, 'statistics.views': -1 })
        .limit(10);
    }

    // Get trending news
    const trendingNews = await News.find({
      status: 'published',
      isActive: true,
      isTrending: true
    })
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ 'statistics.views': -1 })
      .limit(5);

    // Get breaking news
    const breakingNews = await News.find({
      status: 'published',
      isActive: true,
      isBreaking: true
    })
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ publishDate: -1 })
      .limit(3);

    // Get recent reading history
    const recentReading = await News.find({
      _id: { $in: req.user.readHistory.slice(-5).map(item => item.article) }
    })
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ publishDate: -1 })
      .select('title summary category featuredImage publishDate');

    res.json({
      statistics: {
        readArticles,
        savedArticles
      },
      recommendedNews,
      trendingNews,
      breakingNews,
      recentReading
    });
  } catch (error) {
    console.error('User dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user profile
router.get('/profile', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('savedArticles', 'title summary category featuredImage publishDate')
      .populate({
        path: 'readHistory.article',
        select: 'title summary category featuredImage publishDate'
      });

    res.json(user);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', [
  auth,
  authorize('user', 'reporter'),
  body('username').optional().trim().isLength({ min: 3, max: 50 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('profile.firstName').optional().trim().isLength({ min: 1, max: 50 }),
  body('profile.lastName').optional().trim().isLength({ min: 1, max: 50 }),
  body('profile.bio').optional().trim().isLength({ max: 500 }),
  body('profile.phone').optional().trim(),
  body('profile.address').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, profile, preferences } = req.body;
    const userId = req.user.id;

    // Check if username or email is already taken by another user
    if (username || email) {
      const existingUser = await User.findOne({
        $or: [
          ...(username ? [{ username, _id: { $ne: userId } }] : []),
          ...(email ? [{ email, _id: { $ne: userId } }] : [])
        ]
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Username or email already taken' });
      }
    }

    // Update user
    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (profile) updateData.profile = { ...req.user.profile, ...profile };
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Save/Unsave article
router.post('/save-article/:articleId', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { articleId } = req.params;
    const userId = req.user.id;

    // Check if article exists
    const article = await News.findById(articleId);
    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    const user = await User.findById(userId);
    const isSaved = user.savedArticles.includes(articleId);

    if (isSaved) {
      // Remove from saved articles
      user.savedArticles = user.savedArticles.filter(id => id.toString() !== articleId);
      await user.save();
      res.json({ message: 'Article removed from saved items' });
    } else {
      // Add to saved articles
      user.savedArticles.push(articleId);
      await user.save();
      res.json({ message: 'Article saved successfully' });
    }
  } catch (error) {
    console.error('Save article error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get saved articles
router.get('/saved-articles', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user.id;

    const user = await User.findById(userId).populate({
      path: 'savedArticles',
      options: {
        sort: { publishDate: -1 },
        limit: limit * 1,
        skip: (page - 1) * limit
      },
      populate: {
        path: 'author',
        select: 'username profile.firstName profile.lastName profile.avatar reporterType'
      }
    });

    const total = user.savedArticles.length;

    res.json({
      savedArticles: user.savedArticles,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get saved articles error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reading history
router.get('/reading-history', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user.id;

    const user = await User.findById(userId)
      .populate({
        path: 'readHistory.article',
        options: {
          sort: { 'readHistory.readAt': -1 },
          limit: limit * 1,
          skip: (page - 1) * limit
        },
        populate: {
          path: 'author',
          select: 'username profile.firstName profile.lastName profile.avatar reporterType'
        }
      })
      .select('readHistory');

    const total = user.readHistory.length;

    // Sort read history by readAt date
    const sortedHistory = user.readHistory
      .sort((a, b) => new Date(b.readAt) - new Date(a.readAt))
      .slice((page - 1) * limit, page * limit);

    res.json({
      readingHistory: sortedHistory,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get reading history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get personalized news feed
router.get('/feed', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.id;

    const user = await User.findById(userId);
    const favoriteGenres = user.preferences.favoriteGenres || [];

    // Build query based on user preferences
    const query = {
      status: 'published',
      isActive: true
    };

    // If user has favorite genres, prioritize them
    if (favoriteGenres.length > 0) {
      query.category = { $in: favoriteGenres };
    }

    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ publishDate: -1, 'statistics.views': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await News.countDocuments(query);

    // If not enough news from favorite genres, get general news
    let additionalNews = [];
    if (news.length < limit && favoriteGenres.length > 0) {
      const generalQuery = {
        status: 'published',
        isActive: true,
        category: { $nin: favoriteGenres }
      };

      additionalNews = await News.find(generalQuery)
        .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
        .sort({ publishDate: -1, 'statistics.views': -1 })
        .limit(limit * 1 - news.length);
    }

    const allNews = [...news, ...additionalNews];

    res.json({
      news: allNews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get personalized feed error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get news by category with personalization
router.get('/category/:category', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const query = { 
      category, 
      status: 'published', 
      isActive: true 
    };

    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ publishDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await News.countDocuments(query);

    // Check if category is in user's favorites
    const user = await User.findById(req.user.id);
    const isFavorite = user.preferences.favoriteGenres.includes(category);

    res.json({
      news,
      isFavorite,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get category news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add/remove favorite category
router.post('/favorite-category/:category', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { category } = req.params;
    const userId = req.user.id;

    const validCategories = ['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'international', 'local'];
    
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const user = await User.findById(userId);
    const isFavorite = user.preferences.favoriteGenres.includes(category);

    if (isFavorite) {
      // Remove from favorites
      user.preferences.favoriteGenres = user.preferences.favoriteGenres.filter(genre => genre !== category);
    } else {
      // Add to favorites
      user.preferences.favoriteGenres.push(category);
    }

    await user.save();

    res.json({
      message: isFavorite ? 'Category removed from favorites' : 'Category added to favorites',
      favoriteGenres: user.preferences.favoriteGenres
    });
  } catch (error) {
    console.error('Update favorite category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/statistics', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const userId = req.user.id;
    const { period = '7d' } = req.query;

    let startDate = new Date();
    switch (period) {
      case '1d':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const user = await User.findById(userId);

    // Get reading statistics
    const recentReadHistory = user.readHistory.filter(item => 
      new Date(item.readAt) >= startDate
    );

    const readingByCategory = {};
    for (const item of recentReadHistory) {
      const article = await News.findById(item.article);
      if (article) {
        readingByCategory[article.category] = (readingByCategory[article.category] || 0) + 1;
      }
    }

    // Get daily reading activity
    const dailyReading = {};
    for (const item of recentReadHistory) {
      const date = new Date(item.readAt).toISOString().split('T')[0];
      dailyReading[date] = (dailyReading[date] || 0) + 1;
    }

    res.json({
      overview: {
        totalArticlesRead: recentReadHistory.length,
        savedArticles: user.savedArticles.length,
        favoriteCategories: user.preferences.favoriteGenres.length
      },
      byCategory: Object.entries(readingByCategory).map(([category, count]) => ({
        category,
        count
      })),
      daily: Object.entries(dailyReading).map(([date, count]) => ({
        date,
        count
      }))
    });
  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search news
router.get('/search', [auth, authorize('user', 'reporter')], async (req, res) => {
  try {
    const { q: query, page = 1, limit = 10, category, author } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchQuery = {
      status: 'published',
      isActive: true,
      $text: { $search: query }
    };

    if (category) searchQuery.category = category;
    if (author) searchQuery.author = author;

    const news = await News.find(searchQuery)
      .populate('author', 'username profile.firstName profile.lastName profile.avatar reporterType')
      .sort({ score: { $meta: 'textScore' }, publishDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await News.countDocuments(searchQuery);

    res.json({
      news,
      query,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Search news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;