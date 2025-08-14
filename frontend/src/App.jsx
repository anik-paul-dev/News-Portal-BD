import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ErrorBoundary from './components/ErrorBoundary'
import BreakingNewsBanner from './components/BreakingNewsBanner'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import NewsDetail from './pages/NewsDetail'
import CategoryNews from './pages/CategoryNews'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import ReporterDashboard from './pages/ReporterDashboard'
import CreateNews from './pages/CreateNews'
import ReporterNewsManagement from './pages/ReporterNewsManagement'
import ReporterStatistics from './pages/ReporterStatistics'
import AdminUserManagement from './pages/AdminUserManagement'
import AdminNewsReview from './pages/AdminNewsReview'
import AdminAdManagement from './pages/AdminAdManagement'
import AdminSettings from './pages/AdminSettings'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <div className="app">
        <BreakingNewsBanner />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/news/:id" element={<NewsDetail />} />
            <Route path="/category/:category" element={<CategoryNews />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reporter" element={
              <ProtectedRoute roles={['reporter']}>
                <ReporterDashboard />
              </ProtectedRoute>
            } />
            <Route path="/reporter/news" element={
              <ProtectedRoute roles={['reporter']}>
                <ReporterNewsManagement />
              </ProtectedRoute>
            } />
            <Route path="/reporter/news/create" element={
              <ProtectedRoute roles={['reporter']}>
                <CreateNews />
              </ProtectedRoute>
            } />
            <Route path="/reporter/news/:id/edit" element={
              <ProtectedRoute roles={['reporter']}>
                <CreateNews />
              </ProtectedRoute>
            } />
            <Route path="/reporter/statistics" element={
              <ProtectedRoute roles={['reporter']}>
                <ReporterStatistics />
              </ProtectedRoute>
            } />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={['user', 'reporter']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved-articles"
              element={
                <ProtectedRoute roles={['user', 'reporter']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reading-history"
              element={
                <ProtectedRoute roles={['user', 'reporter']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute roles={['user', 'reporter', 'admin']}>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute roles={['admin']}>
                <AdminUserManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/news" element={
              <ProtectedRoute roles={['admin']}>
                <AdminNewsReview />
              </ProtectedRoute>
            } />
            <Route path="/admin/ads" element={
              <ProtectedRoute roles={['admin']}>
                <AdminAdManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute roles={['admin']}>
                <AdminSettings />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-right" />
      </div>
    </ErrorBoundary>
  )
}

export default App