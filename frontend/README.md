# Newspaper Website - Full Stack Application

A comprehensive newspaper website built with React, Vite, MongoDB Atlas, Express.js, Bootstrap, HTML, and CSS.

## 🚀 Quick Start

### Automated Setup
Run the setup script to automatically install dependencies and configure environment files:

**Windows:**
```bash
setup.bat
```

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

### Manual Setup

#### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account
- Git

#### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/newspaper?retryWrites=true&w=majority
   FRONTEND_URL=http://localhost:3000
   SESSION_SECRET=your-super-secret-session-key-change-this-in-production
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Troubleshooting

### Common Issues

#### 1. Backend Error: `authorize is not defined`
**Solution**: This error occurs when the `authorize` middleware is not properly imported. Make sure all route files import the middleware correctly:

```javascript
const { auth, authorize, optionalAuth } = require('../middleware/auth');
```

#### 2. Frontend Error: `useAuth must be used within an AuthProvider`
**Solution**: This error occurs when components try to use the `useAuth` hook outside of the `AuthProvider` context. Make sure your `main.jsx` wraps the app with `AuthProvider`:

```jsx
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
```

#### 3. Frontend Error: `No QueryClient set, use QueryClientProvider to set one`
**Solution**: This error occurs when React Query components are used without a `QueryClientProvider`. Make sure you have:

```jsx
import { QueryClient, QueryClientProvider } from 'react-query';

const queryClient = new QueryClient();

// Wrap your app with QueryClientProvider
<QueryClientProvider client={queryClient}>
  {/* Your app components */}
</QueryClientProvider>
```

#### 4. MongoDB Connection Error
**Solution**: 
- Make sure your MongoDB Atlas cluster is running
- Check your connection string in the `.env` file
- Ensure your IP address is whitelisted in MongoDB Atlas
- Verify your database credentials

#### 5. Port Already in Use
**Solution**: 
- Check if port 5000 (backend) or 3000 (frontend) is already in use
- Kill the process using the port:
  ```bash
  # On Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # On Linux/Mac
  lsof -ti:5000 | xargs kill -9
  ```
- Or change the port in the `.env` file

#### 6. CORS Error
**Solution**: Make sure the `FRONTEND_URL` in your backend `.env` file matches your frontend URL exactly.

#### 7. Missing Dependencies
**Solution**: Run `npm install` in both backend and frontend directories to install all required packages.

### Development Tips

1. **Start Backend First**: Always start the backend server before the frontend to ensure API endpoints are available.

2. **Check Console Logs**: Use browser developer tools to check for JavaScript errors and network requests.

3. **Backend Logs**: Monitor the backend terminal for error messages and database connection status.

4. **Environment Variables**: Double-check that all required environment variables are set correctly.

5. **Database Connection**: Test your MongoDB connection using MongoDB Compass or the Atlas web interface.

## 📋 Features

### Core Features
- **User Authentication**: Secure login/registration system with JWT tokens
- **Role-based Access Control**: User, Reporter, and Admin roles
- **News Management**: Create, read, update, and delete news articles
- **Category System**: Organize news by categories (Sports, Crime, Politics, Business, etc.)
- **News Recommendations**: Personalized news feed based on user preferences
- **Search Functionality**: Full-text search across news articles
- **Comment System**: Users can comment on articles
- **Reading History**: Track user's reading activity
- **Saved Articles**: Bookmark articles for later reading

### User Features
- **Personalized Dashboard**: Custom news feed based on preferences
- **Profile Management**: Update user information and preferences
- **Reading Statistics**: Track reading habits and favorite categories
- **Responsive Design**: Works seamlessly on all devices

### Reporter Features
- **Article Creation**: Rich text editor for creating news articles
- **Draft Management**: Save articles as drafts before publishing
- **Submission Workflow**: Submit articles for admin approval
- **Performance Analytics**: Track article views and engagement
- **Category Specialization**: Reporters specialize in specific news categories

### Admin Features
- **User Management**: Manage all user accounts and permissions
- **Content Moderation**: Approve or reject submitted articles
- **System Analytics**: Comprehensive dashboard with platform statistics
- **Advertisement Management**: Manage ad placements and campaigns
- **System Configuration**: Configure platform settings and features

### Advertisement System
- **Ad Campaigns**: Create and manage advertisement campaigns
- **Targeting Options**: Target ads by location, demographics, and interests
- **Performance Tracking**: Monitor ad impressions, clicks, and conversions
- **Budget Management**: Set daily and total campaign budgets
- **Ad Approval System**: Admin approval for ad campaigns

## 🛠 Technology Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **Vite**: Fast build tool and development server
- **React Router**: Client-side routing
- **Bootstrap 5**: UI framework for responsive design
- **React Bootstrap**: Bootstrap components for React
- **React Query**: Data fetching and caching
- **React Hook Form**: Form handling with validation
- **Axios**: HTTP client for API requests
- **React Hot Toast**: Toast notifications

### Backend
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database (MongoDB Atlas)
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Token for authentication
- **bcryptjs**: Password hashing
- **Multer**: File upload handling
- **Express Validator**: Request validation
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API rate limiting

### Development Tools
- **ESLint**: Code linting
- **Nodemon**: Development server auto-restart
- **Git**: Version control

## 📁 Project Structure

```
newspaper-website/
├── backend/
│   ├── models/           # MongoDB models
│   │   ├── User.js
│   │   ├── News.js
│   │   └── Advertisement.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── news.js
│   │   ├── admin.js
│   │   ├── reporter.js
│   │   ├── user.js
│   │   ├── ads.js
│   │   └── health.js
│   ├── middleware/       # Custom middleware
│   │   └── auth.js
│   ├── uploads/          # File uploads
│   │   ├── news/
│   │   └── ads/
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── utils/           # Utility functions
│   ├── server.js        # Main server file
│   ├── package.json
│   └── .env.example     # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── ErrorBoundary.jsx
│   │   ├── pages/       # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── NewsDetail.jsx
│   │   │   ├── CategoryNews.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── ReporterDashboard.jsx
│   │   ├── context/     # React context
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/       # Custom hooks
│   │   ├── utils/       # Utility functions
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── App.css
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
├── setup.sh            # Linux/Mac setup script
├── setup.bat           # Windows setup script
└── README.md           # Documentation
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/password` - Change password

### News
- `GET /api/news` - Get all news with pagination
- `GET /api/news/:id` - Get single news article
- `POST /api/news` - Create news article (Reporter/Admin)
- `PUT /api/news/:id` - Update news article (Reporter/Admin)
- `DELETE /api/news/:id` - Delete news article (Reporter/Admin)
- `GET /api/news/category/:category` - Get news by category
- `GET /api/news/trending` - Get trending news
- `GET /api/news/breaking` - Get breaking news
- `POST /api/news/:id/comments` - Add comment to news
- `POST /api/news/:id/like` - Like news article

### User
- `GET /api/user/dashboard` - Get user dashboard
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/save-article/:id` - Save/unsave article
- `GET /api/user/saved-articles` - Get saved articles
- `GET /api/user/reading-history` - Get reading history
- `GET /api/user/feed` - Get personalized feed
- `GET /api/user/statistics` - Get user statistics

### Admin
- `GET /api/admin/dashboard` - Get admin dashboard
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/news` - Get all news
- `PUT /api/admin/news/:id/status` - Update news status
- `GET /api/admin/ads` - Get all advertisements
- `PUT /api/admin/ads/:id/status` - Update ad status

### Reporter
- `GET /api/reporter/dashboard` - Get reporter dashboard
- `GET /api/reporter/news` - Get reporter's news
- `POST /api/reporter/news` - Create news article
- `PUT /api/reporter/news/:id` - Update news article
- `POST /api/reporter/news/:id/submit` - Submit news for approval
- `DELETE /api/reporter/news/:id` - Delete news article
- `GET /api/reporter/statistics` - Get reporter statistics

### Advertisements
- `GET /api/ads` - Get active advertisements
- `GET /api/ads/:id` - Get single advertisement
- `POST /api/ads/:id/click` - Track ad click
- `POST /api/ads` - Create advertisement
- `GET /api/ads/my-ads` - Get user's advertisements
- `PUT /api/ads/:id` - Update advertisement
- `DELETE /api/ads/:id` - Delete advertisement

### Health Check
- `GET /api/health` - Health check endpoint

## 🗄 Database Schema

### User Model
```javascript
{
  username: String,
  email: String,
  password: String,
  role: String, // 'user', 'reporter', 'admin'
  reporterType: String, // 'sports', 'crime', 'politics', etc.
  profile: {
    firstName: String,
    lastName: String,
    bio: String,
    avatar: String,
    phone: String,
    address: String,
    dateOfBirth: Date,
    joinDate: Date
  },
  preferences: {
    favoriteGenres: [String],
    emailNotifications: Boolean,
    pushNotifications: Boolean
  },
  isActive: Boolean,
  isVerified: Boolean,
  lastLogin: Date,
  savedArticles: [{ type: ObjectId, ref: 'News' }],
  readHistory: [{
    article: { type: ObjectId, ref: 'News' },
    readAt: Date
  }]
}
```

### News Model
```javascript
{
  title: String,
  content: String,
  summary: String,
  author: { type: ObjectId, ref: 'User' },
  category: String,
  tags: [String],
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
  status: String, // 'draft', 'pending', 'published', 'archived'
  isBreaking: Boolean,
  isFeatured: Boolean,
  isTrending: Boolean,
  priority: Number,
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  statistics: {
    views: Number,
    likes: Number,
    shares: Number,
    comments: Number
  },
  publishDate: Date,
  lastModified: Date,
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
    type: String
  }],
  relatedArticles: [{ type: ObjectId, ref: 'News' }],
  comments: [{
    user: { type: ObjectId, ref: 'User' },
    content: String,
    createdAt: Date,
    isApproved: Boolean
  }],
  isActive: Boolean
}
```

### Advertisement Model
```javascript
{
  title: String,
  description: String,
  advertiser: { type: ObjectId, ref: 'User' },
  type: String, // 'banner', 'sidebar', 'popup', 'video', 'native', 'sponsored'
  category: String,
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
  status: String, // 'pending', 'active', 'paused', 'expired', 'rejected'
  priority: Number,
  budget: {
    total: Number,
    spent: Number,
    daily: Number
  },
  targeting: {
    locations: [String],
    ageGroups: [String],
    genders: [String],
    interests: [String],
    devices: [String]
  },
  schedule: {
    startDate: Date,
    endDate: Date,
    daysOfWeek: [String],
    hours: [{
      start: Number,
      end: Number
    }]
  },
  statistics: {
    impressions: Number,
    clicks: Number,
    conversions: Number,
    ctr: Number,
    cpc: Number
  },
  restrictions: {
    maxImpressions: Number,
    maxClicks: Number,
    maxConversions: Number
  },
  isActive: Boolean,
  isApproved: Boolean,
  approvedBy: { type: ObjectId, ref: 'User' },
  approvedAt: Date,
  rejectionReason: String,
  notes: String
}
```

## 🚀 Deployment

### Backend Deployment
1. Deploy to Heroku/Render/AWS
2. Set up MongoDB Atlas database
3. Configure environment variables
4. Install production dependencies
5. Start the server

### Frontend Deployment
1. Build the frontend:
   ```bash
   npm run build
   ```
2. Deploy to Vercel/Netlify
3. Configure environment variables
4. Set up proper routing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please create an issue in the repository or contact the development team.

### Getting Help
- Check the troubleshooting section above
- Review browser console logs for errors
- Check backend terminal logs for API errors
- Ensure all environment variables are correctly set
- Verify MongoDB connection and network connectivity