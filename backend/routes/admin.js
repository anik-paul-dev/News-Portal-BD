// routes/admin.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const News = require('../models/News');
const Advertisement = require('../models/Advertisement');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Admin Dashboard Statistics
router.get('/dashboard', [auth, authorize('admin')], async (req, res) => {
  try {
    // Get basic statistics
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalReporters = await User.countDocuments({ role: 'reporter' });
    const totalNews = await News.countDocuments();
    const publishedNews = await News.countDocuments({ status: 'published' });
    const pendingNews = await News.countDocuments({ status: 'pending' });
    const totalAds = await Advertisement.countDocuments();
    const activeAds = await Advertisement.countDocuments({ status: 'active' });
    
    // Get recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('username email role createdAt');
    const recentNews = await News.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('author', 'username')
      .select('title status createdAt');
    const recentAds = await Advertisement.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('advertiser', 'username')
      .select('title status createdAt');
    
    // Get news by category statistics
    const newsByCategory = await News.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Get user growth (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      statistics: {
        totalUsers,
        totalReporters,
        totalNews,
        publishedNews,
        pendingNews,
        totalAds,
        activeAds
      },
      recentActivity: {
        users: recentUsers,
        news: recentNews,
        ads: recentAds
      },
      analytics: {
        newsByCategory,
        userGrowth
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// User Management with statistics
router.get('/users', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search, isActive, statusFilter } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-password');
    const total = await User.countDocuments(query);
    
    // Get statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalReporters = await User.countDocuments({ role: 'reporter' });
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    
    res.json({
      users,
      statistics: {
        totalUsers,
        activeUsers,
        totalReporters,
        newUsersThisMonth
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single user
router.get('/users/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user (with different endpoint structure)
router.put('/users', [
  auth, 
  authorize('admin'),
  body('id').notEmpty().withMessage('User ID is required'),
  body('username').optional().trim().isLength({ min: 3, max: 50 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['user', 'reporter', 'admin']),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { id, username, email, role, isActive, reporterType, isVerified } = req.body;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields
    if (username) user.username = username;
    if (email) user.email = email;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (reporterType) user.reporterType = reporterType;
    if (isVerified !== undefined) user.isVerified = isVerified;
    
    await user.save();
    
    res.json({
      message: 'User updated successfully',
      user: user.toObject({ getters: true, transform: (doc, ret) => { delete ret.password; return ret; } })
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle user status
router.put('/users/:id/toggle-status', [auth, authorize('admin')], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Instead of deleting, deactivate the user
    user.isActive = false;
    await user.save();
    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// News Management with statistics
router.get('/news', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, search, author } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (author) query.author = author;
    if (search) {
      query.$text = { $search: search };
    }
    const news = await News.find(query)
      .populate('author', 'username profile.firstName profile.lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await News.countDocuments(query);
    
    // Get statistics
    const totalNews = await News.countDocuments();
    const pendingNews = await News.countDocuments({ status: 'pending' });
    const publishedNews = await News.countDocuments({ status: 'published' });
    const rejectedNews = await News.countDocuments({ status: 'rejected' });
    const todayNews = await News.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    const breakingNews = await News.countDocuments({ isBreaking: true, status: 'published' });
    
    res.json({
      news,
      statistics: {
        total: totalNews,
        pending: pendingNews,
        published: publishedNews,
        rejected: rejectedNews,
        today: todayNews,
        breaking: breakingNews
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get news admin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Review news (comprehensive review endpoint)
router.put('/news/review', [
  auth, 
  authorize('admin'),
  body('newsId').notEmpty().withMessage('News ID is required'),
  body('status').isIn(['published', 'rejected', 'pending', 'draft']),
  body('rejectionReason').optional().trim(),
  body('featured').optional().isBoolean(),
  body('breaking').optional().isBoolean(),
  body('trending').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { newsId, status, rejectionReason, featured, breaking, trending } = req.body;
    const news = await News.findById(newsId);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    
    // Update status
    news.status = status;
    if (status === 'published') {
      news.publishDate = new Date();
    }
    if (status === 'rejected' && rejectionReason) {
      news.rejectionReason = rejectionReason;
    }
    
    // Update flags
    if (featured !== undefined) news.isFeatured = featured;
    if (breaking !== undefined) news.isBreaking = breaking;
    if (trending !== undefined) news.isTrending = trending;
    news.lastModified = new Date();
    
    await news.save();
    
    res.json({
      message: `News ${status} successfully`,
      news
    });
  } catch (error) {
    console.error('Review news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete news
router.delete('/news/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    await News.findByIdAndDelete(req.params.id);
    res.json({ message: 'News deleted successfully' });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject news
router.put('/news/:id/status', [
  auth, 
  authorize('admin'),
  body('status').isIn(['published', 'rejected', 'archived']),
  body('rejectionReason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    const { status, rejectionReason } = req.body;
    news.status = status;
    if (status === 'published') {
      news.publishDate = new Date();
    }
    if (status === 'rejected' && rejectionReason) {
      news.rejectionReason = rejectionReason;
    }
    await news.save();
    res.json({
      message: `News ${status} successfully`,
      news
    });
  } catch (error) {
    console.error('Update news status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Advertisement Management with full CRUD
router.get('/ads', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const ads = await Advertisement.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Advertisement.countDocuments(query);
    
    // Get statistics
    const totalAds = await Advertisement.countDocuments();
    const activeAds = await Advertisement.countDocuments({ status: 'active' });
    const totalClicks = await Advertisement.aggregate([
      { $group: { _id: null, totalClicks: { $sum: '$statistics.clicks' } } }
    ]);
    const totalImpressions = await Advertisement.aggregate([
      { $group: { _id: null, totalImpressions: { $sum: '$statistics.impressions' } } }
    ]);
    
    res.json({
      ads,
      statistics: {
        totalAds,
        activeAds,
        totalClicks: totalClicks[0]?.totalClicks || 0,
        totalImpressions: totalImpressions[0]?.totalImpressions || 0
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get ads admin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


// Update the create advertisement route to handle both image and video URLs properly
router.post('/ads', [
  auth, 
  authorize('admin'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('targetUrl').isURL().withMessage('Valid target URL is required'),
  body('type').isIn(['banner', 'sidebar', 'popup', 'video']).withMessage('Invalid ad type'),
  body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { title, description, imageUrl, videoUrl, targetUrl, type, budget, startDate, endDate } = req.body;
    
    // Create images array from imageUrl (only for non-video ads)
    const images = [];
    if (imageUrl && type !== 'video') {
      images.push({
        url: imageUrl,
        altText: title,
        dimensions: {
          width: 0, // Would be calculated in production
          height: 0
        }
      });
    }
    
    // For video ads, we can still use an image as a poster/thumbnail
    if (imageUrl && type === 'video') {
      images.push({
        url: imageUrl,
        altText: title,
        dimensions: {
          width: 0,
          height: 0
        }
      });
    }
    
    const ad = new Advertisement({
      title,
      description,
      advertiser: req.user.id,
      type,
      category: 'general', // Default category
      images,
      videoUrl: type === 'video' ? videoUrl : null,
      targetUrl,
      budget: {
        total: budget || 0,
        spent: 0,
        daily: budget ? budget / 30 : 0 // Divide by 30 days as a default daily budget
      },
      schedule: {
        startDate: startDate || new Date(),
        endDate: endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now
        daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
        hours: []
      },
      statistics: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        ctr: 0,
        cpc: 0
      },
      status: 'active',
      isActive: true,
      isApproved: true,
      approvedBy: req.user.id,
      approvedAt: new Date()
    });
    
    await ad.save();
    res.status(201).json({
      message: 'Advertisement created successfully',
      ad
    });
  } catch (error) {
    console.error('Create ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update the update advertisement route to handle both image and video URLs properly
router.put('/ads', [
  auth, 
  authorize('admin'),
  body('id').isMongoId().withMessage('Valid ad ID is required'),
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('targetUrl').optional().isURL(),
  body('type').optional().isIn(['banner', 'sidebar', 'popup', 'video']),
  body('budget').optional().isFloat({ min: 0 }),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  body('status').optional().isIn(['pending', 'active', 'paused', 'expired', 'rejected'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { id, title, description, imageUrl, videoUrl, targetUrl, type, budget, startDate, endDate, status } = req.body;
    const ad = await Advertisement.findById(id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Update fields
    if (title) ad.title = title;
    if (description) ad.description = description;
    if (type) ad.type = type;
    if (targetUrl) ad.targetUrl = targetUrl;
    
    // Handle image URL for all ad types (can be used as thumbnail for video ads)
    if (imageUrl) {
      // Update or add image
      if (ad.images.length > 0) {
        ad.images[0].url = imageUrl;
        ad.images[0].altText = title || ad.title;
      } else {
        ad.images.push({
          url: imageUrl,
          altText: title || ad.title,
          dimensions: {
            width: 0,
            height: 0
          }
        });
      }
    }
    
    // Handle video URL for video ads
    if (videoUrl !== undefined && ad.type === 'video') {
      ad.videoUrl = videoUrl;
    }
    
    if (budget !== undefined) {
      ad.budget.total = budget;
      // Update daily budget proportionally
      if (ad.budget.total > 0) {
        const daysDiff = Math.ceil((ad.schedule.endDate - ad.schedule.startDate) / (1000 * 60 * 60 * 24));
        ad.budget.daily = budget / daysDiff;
      }
    }
    if (startDate) ad.schedule.startDate = new Date(startDate);
    if (endDate) ad.schedule.endDate = new Date(endDate);
    if (status !== undefined) {
      ad.status = status;
      // Update isActive based on status
      ad.isActive = status === 'active';
    }
    
    await ad.save();
    res.json({
      message: 'Advertisement updated successfully',
      ad
    });
  } catch (error) {
    console.error('Update ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete advertisement
router.delete('/ads/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    await Advertisement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Advertisement deleted successfully' });
  } catch (error) {
    console.error('Delete ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle ad status
router.put('/ads/:id/toggle-status', [auth, authorize('admin')], async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Toggle between active and paused (not inactive since it's not a valid status in the model)
    if (ad.status === 'active') {
      ad.status = 'paused';
      ad.isActive = false;
    } else {
      ad.status = 'active';
      ad.isActive = true;
    }
    
    await ad.save();
    res.json({
      message: `Advertisement ${ad.status} successfully`,
      ad
    });
  } catch (error) {
    console.error('Toggle ad status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject advertisement
router.put('/ads/:id/status', [
  auth, 
  authorize('admin'),
  body('status').isIn(['active', 'rejected', 'paused']),
  body('rejectionReason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    const { status, rejectionReason } = req.body;
    ad.status = status;
    ad.isApproved = status === 'active';
    ad.approvedBy = req.user.id;
    ad.approvedAt = new Date();
    if (status === 'rejected' && rejectionReason) {
      ad.rejectionReason = rejectionReason;
    }
    await ad.save();
    res.json({
      message: `Advertisement ${status} successfully`,
      ad
    });
  } catch (error) {
    console.error('Update ad status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// System Settings with breaking news
router.get('/settings', [auth, authorize('admin')], async (req, res) => {
  try {
    // Get breaking news settings
    const breakingNews = await News.findOne({ 
      isBreaking: true, 
      status: 'published' 
    }).sort({ createdAt: -1 }).select('title content isBreaking priority createdAt');
    
    // In a real application, you would have a settings collection
    // For now, we'll return default settings with breaking news
    const settings = {
      general: {
        siteName: 'News Portal',
        siteDescription: 'Your trusted source for news and information',
        contactEmail: 'admin@newsportal.com',
        contactPhone: '+1234567890',
        socialMedia: {
          facebook: 'https://facebook.com/newsportal',
          twitter: 'https://twitter.com/newsportal',
          instagram: 'https://instagram.com/newsportal'
        },
        seo: {
          metaTitle: 'News Portal - Latest News',
          metaDescription: 'Stay updated with the latest news from around the world',
          keywords: 'news, breaking news, sports, politics, business'
        }
      },
      breakingNews: breakingNews || {
        title: '',
        content: '',
        isActive: false,
        priority: 1
      }
    };
    
    res.json(settings);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get breaking news specifically
router.get('/breaking-news', [auth, authorize('admin')], async (req, res) => {
  try {
    const breakingNews = await News.findOne({ 
      isBreaking: true, 
      status: 'published' 
    }).sort({ createdAt: -1 }).select('title content isBreaking priority createdAt');
    
    if (!breakingNews) {
      return res.json({
        title: '',
        content: '',
        isActive: false,
        priority: 1
      });
    }
    
    res.json({
      title: breakingNews.title,
      content: breakingNews.content,
      isActive: true,
      priority: breakingNews.priority || 1
    });
  } catch (error) {
    console.error('Get breaking news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update System Settings
router.put('/settings', [auth, authorize('admin')], async (req, res) => {
  try {
    const { type, settings } = req.body;
    
    if (type === 'general') {
      // In a real application, you would update settings in the database
      // For now, we'll just return success
      res.json({ message: 'General settings updated successfully' });
    } else if (type === 'breaking-news') {
      // Handle breaking news updates
      const { title, content, isActive, priority } = settings;
      
      if (isActive) {
        // Find existing breaking news or create new one
        let breakingNews = await News.findOne({ isBreaking: true, status: 'published' });
        
        if (breakingNews) {
          breakingNews.title = title;
          breakingNews.content = content;
          breakingNews.priority = priority || 1;
          breakingNews.isBreaking = true;
          breakingNews.lastModified = new Date();
          await breakingNews.save();
        } else {
          // Create a new breaking news article
          breakingNews = new News({
            title,
            content,
            summary: content.substring(0, 300),
            author: req.user.id,
            category: 'breaking',
            status: 'published',
            isBreaking: true,
            priority: priority || 1,
            publishDate: new Date()
          });
          await breakingNews.save();
        }
      } else {
        // Deactivate breaking news
        const breakingNews = await News.findOne({ isBreaking: true, status: 'published' });
        if (breakingNews) {
          breakingNews.isBreaking = false;
          breakingNews.lastModified = new Date();
          await breakingNews.save();
        }
      }
      
      res.json({ message: 'Breaking news updated successfully' });
    } else {
      res.status(400).json({ message: 'Invalid settings type' });
    }
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update breaking news specifically
router.put('/breaking-news', [auth, authorize('admin')], async (req, res) => {
  try {
    const { title, content, isActive, priority } = req.body;
    
    if (isActive) {
      // Find existing breaking news or create new one
      let breakingNews = await News.findOne({ isBreaking: true, status: 'published' });
      
      if (breakingNews) {
        breakingNews.title = title;
        breakingNews.content = content;
        breakingNews.priority = priority || 1;
        breakingNews.isBreaking = true;
        breakingNews.lastModified = new Date();
        await breakingNews.save();
      } else {
        // Create a new breaking news article
        breakingNews = new News({
          title,
          content,
          summary: content.substring(0, 300),
          author: req.user.id,
          category: 'breaking',
          status: 'published',
          isBreaking: true,
          priority: priority || 1,
          publishDate: new Date()
        });
        await breakingNews.save();
      }
    } else {
      // Deactivate breaking news
      const breakingNews = await News.findOne({ isBreaking: true, status: 'published' });
      if (breakingNews) {
        breakingNews.isBreaking = false;
        breakingNews.lastModified = new Date();
        await breakingNews.save();
      }
    }
    
    res.json({ message: 'Breaking news updated successfully' });
  } catch (error) {
    console.error('Update breaking news error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get System Logs
router.get('/logs', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 50, level, startDate, endDate } = req.query;
    
    // In a real application, you would have a logs collection
    // For now, we'll return mock data
    const logs = [
      {
        id: 1,
        level: 'info',
        message: 'User logged in',
        timestamp: new Date(),
        user: 'john.doe',
        ip: '192.168.1.1'
      },
      {
        id: 2,
        level: 'error',
        message: 'Database connection failed',
        timestamp: new Date(),
        user: 'system',
        ip: '127.0.0.1'
      }
    ];
    
    res.json({
      logs,
      pagination: {
        currentPage: page,
        totalPages: 1,
        totalItems: logs.length,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;