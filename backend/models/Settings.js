const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'Newspaper',
  },
  siteDescription: {
    type: String,
    default: '',
  },
  maintenanceMode: {
    type: Boolean,
    default: false,
  },
  breakingNews: {
    enabled: {
      type: Boolean,
      default: false,
    },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News',
      default: null,
    },
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Settings', settingsSchema);