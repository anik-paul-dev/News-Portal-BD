// utils/api.js
import axios from 'axios'
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})
// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)
// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (passwordData) => api.put('/auth/password', passwordData),
  logout: () => api.post('/auth/logout'),
}
// News API
export const newsAPI = {
  getNews: (params) => api.get('/news', { params }),
  getNewsById: (id) => api.get(`/news/${id}`),
  createNews: (newsData) => api.post('/news', newsData),
  updateNews: (id, newsData) => api.put(`/news/${id}`, newsData),
  deleteNews: (id) => api.delete(`/news/${id}`),
  getNewsByCategory: (category, params) => api.get(`/news/category/${category}`, { params }),
  getTrendingNews: (params) => api.get('/news/trending', { params }),
  getBreakingNews: (params) => api.get('/news/breaking', { params }),
  addComment: (id, commentData) => api.post(`/news/${id}/comments`, commentData),
  likeNews: (id) => api.post(`/news/${id}/like`),
}
// User API
export const userAPI = {
  getDashboard: () => api.get('/user/dashboard'),
  getProfile: () => api.get('/user/profile'),
  updateProfile: (profileData) => api.put('/user/profile', profileData),
  saveArticle: (articleId) => api.post(`/user/save-article/${articleId}`),
  getSavedArticles: (params) => api.get('/user/saved-articles', { params }),
  getReadingHistory: (params) => api.get('/user/reading-history', { params }),
  getFeed: (params) => api.get('/user/feed', { params }),
  getStatistics: (params) => api.get('/user/statistics', { params }),
  searchNews: (params) => api.get('/user/search', { params }),
  toggleFavoriteCategory: (category) => api.post(`/user/favorite-category/${category}`),
}
// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (userData) => api.put('/admin/users', userData),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  getNews: (params) => api.get('/admin/news', { params }),
  reviewNews: (newsData) => api.put('/admin/news/review', newsData),
  deleteNews: (id) => api.delete(`/admin/news/${id}`),
  getAds: (params) => api.get('/admin/ads', { params }),
  createAd: (adData) => api.post('/admin/ads', adData),
  updateAd: (adData) => api.put('/admin/ads', adData),
  deleteAd: (id) => api.delete(`/admin/ads/${id}`),
  toggleAdStatus: (id) => api.put(`/admin/ads/${id}/toggle-status`),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (settings) => api.put('/admin/settings', settings),
  getBreakingNews: () => api.get('/admin/breaking-news'),
  updateBreakingNews: (newsData) => api.put('/admin/breaking-news', newsData),
  getLogs: (params) => api.get('/admin/logs', { params }),
}
// Reporter API
export const reporterAPI = {
  getDashboard: () => api.get('/reporter/dashboard'),
  getMyNews: (params) => api.get('/reporter/news', { params }),
  getNewsById: (id) => api.get(`/reporter/news/${id}`),
  createNews: (newsData) => api.post('/reporter/news', newsData),
  updateNews: (id, newsData) => api.put(`/reporter/news/${id}`, newsData),
  submitNewsForReview: (id) => api.put(`/reporter/news/${id}/submit`),
  deleteNews: (id) => api.delete(`/reporter/news/${id}`),
  getProfile: () => api.get('/reporter/profile'),
  updateProfile: (profileData) => api.put('/reporter/profile', profileData),
  getStatistics: (params) => api.get('/reporter/statistics', { params }),
}
// Advertisement API
export const adAPI = {
  getAds: (params) => api.get('/ads', { params }),
  getAdById: (id) => api.get(`/ads/${id}`),
  trackClick: (id) => api.post(`/ads/${id}/click`),
  trackImpression: (id) => api.post(`/ads/${id}/impression`),
  createAd: (adData) => api.post('/ads', adData),
  getMyAds: (params) => api.get('/ads/my-ads', { params }),
  updateAd: (id, adData) => api.put(`/ads/${id}`, adData),
  deleteAd: (id) => api.delete(`/ads/${id}`),
  toggleAdStatus: (id) => api.put(`/ads/${id}/toggle-status`),
  getAdStatistics: (id) => api.get(`/ads/${id}/statistics`),
  getAdsByCategory: (category, params) => api.get(`/ads/category/${category}`, { params }),
}
// Public API (no auth required)
export const publicAPI = {
  getBreakingNews: () => api.get('/public/breaking-news'),
}
export default api