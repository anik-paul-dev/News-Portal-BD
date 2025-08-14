const mongoose = require('mongoose');

const adSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  advertiser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['banner', 'sidebar', 'popup', 'video', 'native', 'sponsored']
  },
  category: {
    type: String,
    required: true,
    enum: ['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'general']
  },
  images: [{
    url: String,
    altText: String,
    dimensions: {
      width: Number,
      height: Number
    }
  }],
  videoUrl: String,
  targetUrl: String,
  buttonText: String,
  status: {
    type: String,
    enum: ['pending', 'active', 'paused', 'expired', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  budget: {
    total: {
      type: Number,
      required: true,
      min: 0
    },
    spent: {
      type: Number,
      default: 0
    },
    daily: {
      type: Number,
      required: true,
      min: 0
    }
  },
  targeting: {
    locations: [String],
    ageGroups: [String],
    genders: [String],
    interests: [String],
    devices: [String]
  },
  schedule: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    daysOfWeek: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    hours: [{
      start: Number,
      end: Number
    }]
  },
  statistics: {
    impressions: {
      type: Number,
      default: 0
    },
    clicks: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    },
    ctr: {
      type: Number,
      default: 0
    },
    cpc: {
      type: Number,
      default: 0
    }
  },
  restrictions: {
    maxImpressions: Number,
    maxClicks: Number,
    maxConversions: Number
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  rejectionReason: String,
  notes: String
}, {
  timestamps: true
});

// Create compound index for efficient queries
adSchema.index({ status: 1, priority: -1, schedule: 1 });
adSchema.index({ category: 1, type: 1 });
adSchema.index({ advertiser: 1, createdAt: -1 });

module.exports = mongoose.model('Advertisement', adSchema);