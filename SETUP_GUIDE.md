# Newspaper Website - Setup and Troubleshooting Guide

## Current Issues Fixed

✅ **Link Component Casing Warning** - Fixed in CategoryNews.jsx
✅ **Removed Mock Data** - All routes now use real MongoDB connections
✅ **Added Missing Admin Routes** - Frontend routing now includes all admin paths
✅ **Fixed Route Order** - News routes properly ordered to prevent conflicts

## MongoDB Setup

### Option 1: Automatic Setup (Recommended)

```bash
# Navigate to the newspaper website directory
cd /home/z/my-project/newspaper-website

# Run the MongoDB setup script
sudo ./setup_mongodb.sh

# After MongoDB is installed and running, create the admin users
node create_admin_user.js
```

### Option 2: Manual MongoDB Installation

#### For Ubuntu/Debian:
```bash
# Update package list
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb

# Start MongoDB service
sudo systemctl start mongod

# Enable MongoDB to start on boot
sudo systemctl enable mongod
```

#### For CentOS/RHEL:
```bash
# Add MongoDB repository
sudo cat > /etc/yum.repos.d/mongodb-org.repo << EOF
[mongodb-org-4.4]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/4.4/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-4.4.asc
EOF

# Install MongoDB
sudo yum install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod

# Enable MongoDB to start on boot
sudo systemctl enable mongod
```

#### For macOS (using Homebrew):
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

#### For Windows:
1. Download MongoDB from https://www.mongodb.com/try/download/community
2. Follow the installation wizard
3. Start MongoDB as a service

### Create Admin Users

After MongoDB is running, create the admin users:

```bash
# Navigate to the newspaper website directory
cd /home/z/my-project/newspaper-website

# Create admin users
node create_admin_user.js
```

## Login Credentials

After running the setup scripts, you can use these credentials:

### **Admin Login**
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Role**: System Administrator
- **Access**: Full system access, user management, content approval

### **Reporter Login**
- **Email**: `reporter@example.com`
- **Password**: `reporter123`
- **Role**: Sports Reporter
- **Access**: Create and manage articles, view statistics

### **Regular User Login**
- **Email**: `user@example.com`
- **Password**: `user123`
- **Role**: Regular Reader
- **Access**: Read articles, save favorites, reading history

## Starting the Application

### Backend Server
```bash
# Navigate to backend directory
cd /home/z/my-project/newspaper-website/backend

# Install dependencies (if not already installed)
npm install

# Start the backend server
npm run dev
```

### Frontend Server
```bash
# Navigate to frontend directory
cd /home/z/my-project/newspaper-website/frontend

# Install dependencies (if not already installed)
npm install

# Start the frontend development server
npm run dev
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Troubleshooting

### Issue: MongoDB Connection Timeout
**Error**: `MongooseError: Operation buffering timed out after 10000ms`

**Solution**:
1. Check if MongoDB is running:
   ```bash
   sudo systemctl status mongod
   ```

2. If not running, start MongoDB:
   ```bash
   sudo systemctl start mongod
   ```

3. Check MongoDB connection string in `/backend/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/newspaper
   ```

### Issue: Backend Server Won't Start
**Error**: Port 5000 already in use

**Solution**:
1. Find the process using port 5000:
   ```bash
   lsof -i :5000
   ```

2. Kill the process:
   ```bash
   kill -9 <PID>
   ```

3. Restart the backend server:
   ```bash
   cd /home/z/my-project/newspaper-website/backend
   npm run dev
   ```

### Issue: Frontend Server Won't Start
**Error**: Port 3000 already in use

**Solution**:
1. Find the process using port 3000:
   ```bash
   lsof -i :3000
   ```

2. Kill the process:
   ```bash
   kill -9 <PID>
   ```

3. Restart the frontend server:
   ```bash
   cd /home/z/my-project/newspaper-website/frontend
   npm run dev
   ```

### Issue: Admin Routes Not Found
**Error**: `No routes matched location "/admin/settings"`

**Solution**: This should be fixed now with the updated routing. If you still see this error:

1. Check that you're using the updated App.jsx file
2. Make sure you're logged in as an admin user
3. Clear browser cache and refresh the page

### Issue: Cannot Create Articles as Reporter
**Error**: Create article button doesn't work

**Solution**: This should be fixed now with the CreateNews component. If you still have issues:

1. Make sure you're logged in as a reporter
2. Check that the backend server is running on port 5000
3. Check browser console for any JavaScript errors

### Issue: User Dashboard Shows 500 Errors
**Error**: `GET http://localhost:5000/api/user/dashboard 500 (Internal Server Error)`

**Solution**:
1. Ensure MongoDB is running and accessible
2. Check that the user has the required data structure (try creating a fresh user)
3. Check backend logs for specific error messages:
   ```bash
   cd /home/z/my-project/newspaper-website/backend
   tail -f backend.log
   ```

## Testing the Application

### 1. Test News Endpoints
```bash
# Test breaking news
curl http://localhost:5000/api/news/breaking

# Test trending news
curl http://localhost:5000/api/news/trending

# Test all news
curl http://localhost:5000/api/news
```

### 2. Test Authentication
```bash
# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### 3. Test User Dashboard
```bash
# Get user dashboard (replace TOKEN with actual token)
curl http://localhost:5000/api/user/dashboard \
  -H "Authorization: Bearer TOKEN"
```

## File Structure

```
/home/z/my-project/newspaper-website/
├── backend/
│   ├── routes/
│   │   ├── auth.js  
│   │   ├── news.js 
│   │   ├── user.js  
│   │   ├── reporter.js      
│   │   └── admin.js       
│   │   └── health.js    
│   │   └── debug.js   
│   │   └── public.js    
│   ├── models/
│   │   ├── User.js      
│   │   ├── News.js          
│   │   └── Advertisement.js  
│   ├── middleware/
│   │   └── auth.j
│   ├── server.js 
│   ├── package.json       
│   ├── .env                 
│   
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx   
│   │   │   ├── Login.jsx   
│   │   │   ├── Register.jsx       
│   │   │   ├── Dashboard.jsx    
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ReporterDashboard.jsx
│   │   │   ├── CreateNews.jsx         
│   │   │   └── CategoryNews.jsx    
│   │   │   ├── AdminAdManagement.jsx
│   │   │   ├── AdminNewsReview.jsx
│   │   │   ├── AdminSettings.jsx
│   │   │   ├── AdminUserManagement.jsx
│   │   │   ├── ReporterNewsManagement.jsx
│   │   │   ├── ReporterStatistics.jsx
│   │   │   
│   │   ├── components/
│   │   │   ├── Navbar.jsx          
│   │   │   ├── Footer.jsx  
│   │   │   └── ProtectedRoute.jsx    
│   │   │   └── ErrorBoundary.jsx
│   │   │   
│   │   └── App.jsx  
│   │   └── main.jsx  
│   │   └── index.css  
│   │   └── App.css  
│   │              
│   └── index.html:
│   └── package.json
│   └── vite.config.js

```

## Support

If you encounter any issues not covered in this guide:

1. Check the browser console for JavaScript errors
2. Check the backend logs (`backend/backend.log`) for server errors
3. Ensure MongoDB is running and accessible
4. Verify all environment variables are set correctly
5. Make sure both frontend and backend servers are running

For additional support, please provide:
- The exact error message
- Which page/functionality you're trying to access
- Browser console errors (if any)
- Backend server logs (relevant portion)