const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'reporter', 'admin'],
    default: 'user'
  },
  reporterType: {
    type: String,
    enum: ['sports', 'crime', 'politics', 'business', 'entertainment', 'technology', 'health', 'education', null],
    default: null
  },
  profile: {
    firstName: String,
    lastName: String,
    bio: String,
    avatar: String,
    phone: String,
    address: String,
    dateOfBirth: Date,
    joinDate: {
      type: Date,
      default: Date.now
    }
  },
  preferences: {
    favoriteGenres: [String],
    emailNotifications: {
      type: Boolean,
      default: true
    },
    pushNotifications: {
      type: Boolean,
      default: true
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: Date,
  savedArticles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'News'
  }],
  readHistory: [{
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);