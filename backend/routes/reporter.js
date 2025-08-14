const express = require('express');
const { body, validationResult } = require('express-validator');
const News = require('../models/News');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Reporter Dashboard
router.get('/dashboard', [auth, authorize('reporter')], async (req, res) => {
  try {
    const reporterId = req.user.id;

    // Get reporter statistics
    const totalNews = await News.countDocuments({ author: reporterId });
    const publishedNews = await News.countDocuments({ author: reporterId, status: 'published' });
    const pendingNews = await News.countDocuments({ author: reporterId, status: 'pending' });
    const totalViews = await News.aggregate([
      { $match: { author: reporterId } },
      { $group: { _id: null, totalViews: { $sum: '$statistics.views' } } }
    ]);

    // Get recent news
    const recentNews = await News.find({ author: reporterId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status category statistics.views createdAt');

    // Get news by category
    const newsByCategory = await News.aggregate([
      { $match: { author: reporterId } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get top performing articles
    const topArticles = await News.find({ author: reporterId, status: 'published' })
      .sort({ 'statistics.views': -1 })
      .limit(3)
      .select('title category statistics.views statistics.likes createdAt');

    res.json({
      statistics: {
        totalNews,
        publishedNews,
        pendingNews,
        totalViews: totalViews[0]?.totalViews || 0
      },
      recentNews,
      newsByCategory,
      topArticles
    });
  } catch (error) {
    console.error('Reporter dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reporter's news (updated for frontend compatibility)
router.get('/news', [auth, authorize('reporter')], async (req, res) => {
  try {
    const { page = 1, limit = 10, statusFilter, searchTerm, category } = req.query;
    const reporterId = req.user.id;

    const query = { author: reporterId };
    if (statusFilter && statusFilter !== 'all') query.status = statusFilter;
    if (category && category !== 'all') query.category = category;
    if (searchTerm) {
      query.$text = { $search: searchTerm };
    }

    const news = await News.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await News.countDocuments(query);

    res.json({
      news,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get reporter news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single news article (for editing)
router.get('/news/:id', [auth, authorize('reporter')], async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Check if user is the author
    if (news.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(news);
  } catch (error) {
    console.error('Get reporter news article error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create news article
router.post('/news', [
  auth,
  authorize('reporter'),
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

    const { title, content, summary, category, tags, seo, location, sources, images, featuredImage } = req.body;

    const news = new News({
      title,
      content,
      summary,
      author: req.user.id,
      category,
      tags: tags || [],
      images: images || [],
      featuredImage: featuredImage || null,
      seo: seo || {},
      location: location || {},
      sources: sources || [],
      status: 'pending' // Reporters submit as pending for admin approval
    });

    await news.save();

    res.status(201).json({
      message: 'News article created successfully and submitted for approval',
      news
    });
  } catch (error) {
    console.error('Create news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update news article
router.put('/news/:id', [
  auth,
  authorize('reporter'),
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

    // Check if user is the author
    if (news.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Cannot update published articles
    if (news.status === 'published') {
      return res.status(400).json({ message: 'Cannot update published articles' });
    }

    const { title, content, summary, category, tags, seo, location, sources, images, featuredImage } = req.body;

    // Update fields
    if (title) news.title = title;
    if (content) news.content = content;
    if (summary) news.summary = summary;
    if (category) news.category = category;
    if (tags) news.tags = tags;
    if (seo) news.seo = seo;
    if (location) news.location = location;
    if (sources) news.sources = sources;
    if (images) news.images = images;
    if (featuredImage) news.featuredImage = featuredImage;

    news.lastModified = new Date();
    await news.save();

    res.json({
      message: 'News article updated successfully',
      news
    });
  } catch (error) {
    console.error('Update news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit news for approval
router.put('/news/:id/submit', [auth, authorize('reporter')], async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Check if user is the author
    if (news.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (news.status === 'published') {
      return res.status(400).json({ message: 'Article is already published' });
    }

    news.status = 'pending';
    news.lastModified = new Date();
    await news.save();

    res.json({
      message: 'News article submitted for approval',
      news
    });
  } catch (error) {
    console.error('Submit news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete news article
router.delete('/news/:id', [auth, authorize('reporter')], async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News article not found' });
    }

    // Check if user is the author
    if (news.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Cannot delete published articles
    if (news.status === 'published') {
      return res.status(400).json({ message: 'Cannot delete published articles' });
    }

    news.isActive = false;
    await news.save();

    res.json({ message: 'News article deleted successfully' });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reporter profile
router.get('/profile', [auth, authorize('reporter')], async (req, res) => {
  try {
    const reporter = await User.findById(req.user.id).select('-password');
    res.json(reporter);
  } catch (error) {
    console.error('Get reporter profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update reporter profile
router.put('/profile', [
  auth,
  authorize('reporter'),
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
    const reporterId = req.user.id;

    // Check if username or email is already taken by another user
    if (username || email) {
      const existingUser = await User.findOne({
        $or: [
          ...(username ? [{ username, _id: { $ne: reporterId } }] : []),
          ...(email ? [{ email, _id: { $ne: reporterId } }] : [])
        ]
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Username or email already taken' });
      }
    }

    // Update reporter
    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (profile) updateData.profile = { ...req.user.profile, ...profile };
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

    const reporter = await User.findByIdAndUpdate(
      reporterId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      reporter
    });
  } catch (error) {
    console.error('Update reporter profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get news statistics (updated for frontend compatibility)
router.get('/statistics', [auth, authorize('reporter')], async (req, res) => {
  try {
    const reporterId = req.user.id;
    const { timeRange = '30d' } = req.query;

    let startDate = new Date();
    switch (timeRange) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Get overview statistics
    const stats = await News.aggregate([
      {
        $match: {
          author: reporterId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalArticles: { $sum: 1 },
          publishedArticles: {
            $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
          },
          totalViews: { $sum: '$statistics.views' },
          totalLikes: { $sum: '$statistics.likes' },
          totalShares: { $sum: '$statistics.shares' }
        }
      }
    ]);

    // Get articles by category
    const categoryStats = await News.aggregate([
      {
        $match: {
          author: reporterId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          views: { $sum: '$statistics.views' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get top performing articles
    const topArticles = await News.find({
      author: reporterId,
      status: 'published',
      createdAt: { $gte: startDate }
    })
      .sort({ 'statistics.views': -1 })
      .limit(10)
      .select('title category statistics views createdAt');

    // Get monthly trend
    const monthlyTrend = await News.aggregate([
      {
        $match: {
          author: reporterId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m', date: '$createdAt' }
          },
          articles: { $sum: 1 },
          views: { $sum: '$statistics.views' },
          likes: { $sum: '$statistics.likes' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Calculate average views per article for monthly trend
    const monthlyTrendWithAvg = monthlyTrend.map(month => ({
      ...month,
      averageViews: month.articles > 0 ? Math.round(month.views / month.articles) : 0
    }));

    // Get new articles this month
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);
    
    const newArticlesThisMonth = await News.countDocuments({
      author: reporterId,
      createdAt: { $gte: thisMonthStart }
    });

    // Get views this month
    const viewsThisMonth = await News.aggregate([
      {
        $match: {
          author: reporterId,
          createdAt: { $gte: thisMonthStart }
        }
      },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$statistics.views' },
          totalLikes: { $sum: '$statistics.likes' },
          totalShares: { $sum: '$statistics.shares' }
        }
      }
    ]);

    // Get recent activity
    const recentActivity = await News.find({
      author: reporterId,
      createdAt: { $gte: startDate }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title status createdAt');

    const activityList = recentActivity.map(article => ({
      title: article.title,
      action: `Article ${article.status}`,
      timestamp: article.createdAt
    }));

    res.json({
      overview: {
        totalArticles: stats[0]?.totalArticles || 0,
        publishedArticles: stats[0]?.publishedArticles || 0,
        totalViews: stats[0]?.totalViews || 0,
        totalLikes: stats[0]?.totalLikes || 0,
        totalShares: stats[0]?.totalShares || 0,
        newArticlesThisMonth,
        viewsThisMonth: viewsThisMonth[0]?.totalViews || 0,
        likesThisMonth: viewsThisMonth[0]?.totalLikes || 0,
        sharesThisMonth: viewsThisMonth[0]?.totalShares || 0
      },
      byCategory: categoryStats,
      topArticles,
      monthlyTrend: monthlyTrendWithAvg,
      recentActivity: activityList
    });
  } catch (error) {
    console.error('Get reporter statistics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;