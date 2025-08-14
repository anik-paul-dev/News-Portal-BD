const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    minlength: 100
  },
  summary: {
    type: String,
    required: true,
    maxlength: 300
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', 'international', 'local']
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    url: String,
    caption: String,
    altText: String
  }],
  featuredImage: {
    url: String,
    caption: String,
    altText: String
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'published', 'archived'],
    default: 'draft'
  },
  isBreaking: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isTrending: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  statistics: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    }
  },
  publishDate: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  expirationDate: Date,
  location: {
    city: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  sources: [{
    name: String,
    url: String,
    type: {
      type: String,
      enum: ['primary', 'secondary', 'reference']
    }
  }],
  relatedArticles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'News'
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    isApproved: {
      type: Boolean,
      default: false
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create text index for search functionality
newsSchema.index({
  title: 'text',
  content: 'text',
  summary: 'text',
  tags: 'text'
}, {
  weights: {
    title: 3,
    summary: 2,
    content: 1,
    tags: 2
  },
  name: 'news_text_index'
});

// Create compound index for efficient queries
newsSchema.index({ category: 1, status: 1, publishDate: -1 });
newsSchema.index({ author: 1, publishDate: -1 });
newsSchema.index({ isFeatured: 1, publishDate: -1 });
newsSchema.index({ isTrending: 1, publishDate: -1 });

module.exports = mongoose.model('News', newsSchema);