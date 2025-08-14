const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection string - update if needed
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/newspaper';

async function createAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Define User schema (simplified version)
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

    // Create User model
    const User = mongoose.model('User', userSchema);

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@example.com' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
      profile: {
        firstName: 'System',
        lastName: 'Administrator',
        bio: 'System Administrator with full access to the newspaper website',
        joinDate: new Date()
      },
      preferences: {
        favoriteGenres: ['politics', 'business', 'technology'],
        emailNotifications: true,
        pushNotifications: true
      },
      isActive: true,
      isVerified: true
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('Role: admin');

    // Create a sample reporter user
    const reporterUser = new User({
      username: 'reporter',
      email: 'reporter@example.com',
      password: 'reporter123',
      role: 'reporter',
      reporterType: 'sports',
      profile: {
        firstName: 'Sports',
        lastName: 'Reporter',
        bio: 'Experienced sports reporter covering local and national sports events',
        joinDate: new Date()
      },
      preferences: {
        favoriteGenres: ['sports', 'entertainment'],
        emailNotifications: true,
        pushNotifications: true
      },
      isActive: true,
      isVerified: true
    });

    await reporterUser.save();
    console.log('\nSample reporter user created!');
    console.log('Email: reporter@example.com');
    console.log('Password: reporter123');
    console.log('Role: reporter');
    console.log('Reporter Type: sports');

    // Create a sample regular user
    const regularUser = new User({
      username: 'user',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
      profile: {
        firstName: 'Regular',
        lastName: 'User',
        bio: 'Regular user interested in technology and health news',
        joinDate: new Date()
      },
      preferences: {
        favoriteGenres: ['technology', 'health'],
        emailNotifications: true,
        pushNotifications: true
      },
      isActive: true,
      isVerified: true
    });

    await regularUser.save();
    console.log('\nSample regular user created!');
    console.log('Email: user@example.com');
    console.log('Password: user123');
    console.log('Role: user');

    console.log('\nAll sample users created successfully!');
    console.log('You can now use these credentials to test the website.');

  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the script
createAdminUser();