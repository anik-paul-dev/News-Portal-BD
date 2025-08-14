// routes/ads.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const Advertisement = require('../models/Advertisement');
const { auth, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/ads'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed!'));
    }
  }
});

// Get all active advertisements
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      type, 
      location,
      status = 'active'
    } = req.query;
    const query = { 
      status: status, 
      isActive: true 
    };
    
    // Apply filters
    if (category) query.category = category;
    if (type) query.type = type;
    
    // Check if ad is currently scheduled
    const now = new Date();
    query.$and = [
      { 'schedule.startDate': { $lte: now } },
      { 'schedule.endDate': { $gte: now } }
    ];
    
    // Location targeting (simplified)
    if (location) {
      query.$or = [
        { 'targeting.locations': { $size: 0 } },
        { 'targeting.locations': location }
      ];
    }
    
    const ads = await Advertisement.find(query)
      .populate('advertiser', 'username profile.firstName profile.lastName profile.avatar')
      .sort({ priority: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
      
    const total = await Advertisement.countDocuments(query);
    
    res.json({
      ads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get ads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single advertisement
router.get('/:id', async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id)
      .populate('advertiser', 'username profile.firstName profile.lastName profile.avatar');
      
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    res.json(ad);
  } catch (error) {
    console.error('Get single ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Track ad click
router.post('/:id/click', async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Increment click count
    ad.statistics.clicks += 1;
    
    // Calculate CTR and CPC
    if (ad.statistics.impressions > 0) {
      ad.statistics.ctr = (ad.statistics.clicks / ad.statistics.impressions) * 100;
    }
    
    if (ad.statistics.clicks > 0) {
      ad.statistics.cpc = ad.budget.spent / ad.statistics.clicks;
    }
    
    await ad.save();
    
    res.json({ 
      message: 'Click tracked successfully',
      targetUrl: ad.targetUrl 
    });
  } catch (error) {
    console.error('Track ad click error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Track ad impression
router.post('/:id/impression', async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Increment impression count
    ad.statistics.impressions += 1;
    
    // Calculate CTR
    if (ad.statistics.impressions > 0) {
      ad.statistics.ctr = (ad.statistics.clicks / ad.statistics.impressions) * 100;
    }
    
    await ad.save();
    
    res.json({ message: 'Impression tracked successfully' });
  } catch (error) {
    console.error('Track ad impression error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create advertisement (User and Admin)
router.post('/', [
  auth,
  authorize('user', 'admin'),
  upload.array('images', 3),
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
  body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Description must be between 10 and 500 characters'),
  body('type').isIn(['banner', 'sidebar', 'popup', 'video', 'native', 'sponsored']).withMessage('Invalid advertisement type'),
  body('category').isIn(['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'general']).withMessage('Invalid category'),
  body('targetUrl').isURL().withMessage('Target URL must be a valid URL'),
  body('budget.total').isFloat({ min: 0 }).withMessage('Total budget must be a positive number'),
  body('budget.daily').isFloat({ min: 0 }).withMessage('Daily budget must be a positive number'),
  body('schedule.startDate').isISO8601().withMessage('Start date must be a valid date'),
  body('schedule.endDate').isISO8601().withMessage('End date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { 
      title, 
      description, 
      type, 
      category, 
      targetUrl, 
      buttonText,
      budget,
      schedule,
      targeting,
      restrictions,
      notes 
    } = req.body;
    
    // Process uploaded images
    const images = req.files ? req.files.map(file => ({
      url: `/uploads/ads/${file.filename}`,
      altText: file.originalname,
      dimensions: {
        width: 0, // Would be calculated in production
        height: 0
      }
    })) : [];
    
    const ad = new Advertisement({
      title,
      description,
      advertiser: req.user.id,
      type,
      category,
      images,
      videoUrl: req.body.videoUrl || null,
      targetUrl,
      buttonText,
      budget: {
        total: parseFloat(budget.total),
        spent: 0,
        daily: parseFloat(budget.daily)
      },
      schedule: {
        startDate: new Date(schedule.startDate),
        endDate: new Date(schedule.endDate),
        daysOfWeek: schedule.daysOfWeek || [],
        hours: schedule.hours || []
      },
      targeting: targeting || {},
      restrictions: restrictions || {},
      notes
    });
    
    await ad.save();
    
    // Populate advertiser details
    await ad.populate('advertiser', 'username profile.firstName profile.lastName profile.avatar');
    
    res.status(201).json({
      message: 'Advertisement created successfully and submitted for approval',
      ad
    });
  } catch (error) {
    console.error('Create ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's advertisements
router.get('/my-ads', [auth, authorize('user', 'admin')], async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const userId = req.user.id;
    const query = { advertiser: userId };
    if (status) query.status = status;
    
    const ads = await Advertisement.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
      
    const total = await Advertisement.countDocuments(query);
    
    res.json({
      ads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get user ads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update advertisement
router.put('/:id', [
  auth,
  authorize('user', 'admin'),
  upload.array('images', 3),
  body('title').optional().trim().isLength({ min: 3, max: 100 }),
  body('description').optional().trim().isLength({ min: 10, max: 500 }),
  body('type').optional().isIn(['banner', 'sidebar', 'popup', 'video', 'native', 'sponsored']),
  body('category').optional().isIn(['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'general']),
  body('targetUrl').optional().isURL(),
  body('budget.total').optional().isFloat({ min: 0 }),
  body('budget.daily').optional().isFloat({ min: 0 }),
  body('schedule.startDate').optional().isISO8601(),
  body('schedule.endDate').optional().isISO8601()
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
    
    // Check if user is the advertiser or an admin
    if (ad.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Cannot update active ads
    if (ad.status === 'active') {
      return res.status(400).json({ message: 'Cannot update active advertisements' });
    }
    
    const { 
      title, 
      description, 
      type, 
      category, 
      targetUrl, 
      buttonText,
      budget,
      schedule,
      targeting,
      restrictions,
      notes 
    } = req.body;
    
    // Update fields
    if (title) ad.title = title;
    if (description) ad.description = description;
    if (type) ad.type = type;
    if (category) ad.category = category;
    if (targetUrl) ad.targetUrl = targetUrl;
    if (buttonText) ad.buttonText = buttonText;
    if (budget) {
      if (budget.total) ad.budget.total = parseFloat(budget.total);
      if (budget.daily) ad.budget.daily = parseFloat(budget.daily);
    }
    if (schedule) {
      if (schedule.startDate) ad.schedule.startDate = new Date(schedule.startDate);
      if (schedule.endDate) ad.schedule.endDate = new Date(schedule.endDate);
      if (schedule.daysOfWeek) ad.schedule.daysOfWeek = schedule.daysOfWeek;
      if (schedule.hours) ad.schedule.hours = schedule.hours;
    }
    if (targeting) ad.targeting = targeting;
    if (restrictions) ad.restrictions = restrictions;
    if (notes) ad.notes = notes;
    
    // Process uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: `/uploads/ads/${file.filename}`,
        altText: file.originalname,
        dimensions: {
          width: 0,
          height: 0
        }
      }));
      ad.images = [...ad.images, ...newImages];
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
router.delete('/:id', [auth, authorize('user', 'admin')], async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Check if user is the advertiser or an admin
    if (ad.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Cannot delete active ads
    if (ad.status === 'active') {
      return res.status(400).json({ message: 'Cannot delete active advertisements' });
    }
    
    ad.isActive = false;
    await ad.save();
    
    res.json({ message: 'Advertisement deleted successfully' });
  } catch (error) {
    console.error('Delete ad error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Pause/Resume advertisement
router.put('/:id/toggle-status', [auth, authorize('user', 'admin')], async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Check if user is the advertiser or an admin
    if (ad.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (ad.status === 'active') {
      ad.status = 'paused';
    } else if (ad.status === 'paused') {
      ad.status = 'active';
    } else {
      return res.status(400).json({ message: 'Can only toggle active or paused advertisements' });
    }
    
    await ad.save();
    
    res.json({
      message: `Advertisement ${ad.status === 'active' ? 'resumed' : 'paused'} successfully`,
      ad
    });
  } catch (error) {
    console.error('Toggle ad status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get advertisement statistics
router.get('/:id/statistics', [auth, authorize('user', 'admin')], async (req, res) => {
  try {
    const ad = await Advertisement.findById(req.params.id);
    if (!ad) {
      return res.status(404).json({ message: 'Advertisement not found' });
    }
    
    // Check if user is the advertiser or an admin
    if (ad.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Calculate performance metrics
    const performance = {
      budgetUtilization: (ad.budget.spent / ad.budget.total) * 100,
      daysRemaining: Math.ceil((ad.schedule.endDate - new Date()) / (1000 * 60 * 60 * 24)),
      avgDailySpend: ad.budget.spent / Math.max(1, Math.ceil((new Date() - ad.schedule.startDate) / (1000 * 60 * 60 * 24))),
      projectedTotalSpend: (ad.budget.spent / Math.max(1, Math.ceil((new Date() - ad.schedule.startDate) / (1000 * 60 * 60 * 24)))) * 
                          Math.ceil((ad.schedule.endDate - ad.schedule.startDate) / (1000 * 60 * 60 * 24))
    };
    
    res.json({
      statistics: ad.statistics,
      budget: ad.budget,
      schedule: ad.schedule,
      performance
    });
  } catch (error) {
    console.error('Get ad statistics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get advertisements by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 5 } = req.query;
    
    const query = { 
      category, 
      status: 'active', 
      isActive: true 
    };
    
    const now = new Date();
    query.$and = [
      { 'schedule.startDate': { $lte: now } },
      { 'schedule.endDate': { $gte: now } }
    ];
    
    const ads = await Advertisement.find(query)
      .populate('advertiser', 'username profile.firstName profile.lastName')
      .sort({ priority: -1, 'statistics.impressions': -1 })
      .limit(limit * 1);
      
    res.json({ ads });
  } catch (error) {
    console.error('Get ads by category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;