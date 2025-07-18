import axios from 'axios';

// Base API configuration with fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

console.log('API Base URL:', API_BASE_URL); // Debug log

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Add timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url); // Debug log
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url); // Debug log
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data, error.config?.url);
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access-token');
      window.location.href = '/login';
    } else if (error.response?.status === 404) {
      console.error('API Endpoint not found:', error.config?.url);
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout:', error.config?.url);
    }
    
    return Promise.reject(error);
  }
);

// ========== AUTHENTICATION SERVICES ==========

export const authAPI = {
  register: (userData) => api.post('/register', userData),
  login: (credentials) => api.post('/login', credentials),
  getJWT: (email) => api.post('/jwt', { email }),
  verifyToken: () => api.get('/verify-token'),
  getUserByEmail: (email) => api.get(`/users/${email}`),
  getProfile: () => api.get('/profile'),
  updateProfile: (profileData) => api.put('/profile', profileData),
};

// ========== CAMP SERVICES ==========

export const campAPI = {
  // Get all camps with filtering
  getAllCamps: (params = {}) => api.get('/camps', { params }),
  
  // Get popular camps
  getPopularCamps: () => api.get('/camps/popular'),
  
  // Get single camp
  getCampById: (id) => api.get(`/camps/${id}`),
  
  // Organizer operations
  createCamp: (campData) => api.post('/camps', campData),
  updateCamp: (id, campData) => api.put(`/camps/${id}`, campData),
  deleteCamp: (id) => api.delete(`/camps/${id}`),
  getOrganizerCamps: () => api.get('/organizer/camps'),
};

// ========== REGISTRATION SERVICES ==========

export const registrationAPI = {
  // Join camp
  joinCamp: (registrationData) => api.post('/registrations', registrationData),
  
  // Get participant registrations
  getParticipantRegistrations: () => api.get('/registrations/participant'),
  
  // Get organizer registrations
  getOrganizerRegistrations: () => api.get('/registrations/organizer'),
  
  // Confirm registration (organizer)
  confirmRegistration: (id) => api.put(`/registrations/${id}/confirm`),
  
  // Cancel registration
  cancelRegistration: (id) => api.delete(`/registrations/${id}`),
};

// ========== PAYMENT SERVICES ==========

export const paymentAPI = {
  // Process payment
  processPayment: (paymentData) => api.post('/payments', paymentData),
  
  // Get payment history
  getPaymentHistory: () => api.get('/payments/history'),
};

// ========== FEEDBACK SERVICES ==========

export const feedbackAPI = {
  // Submit feedback
  submitFeedback: (feedbackData) => api.post('/feedbacks', feedbackData),
  
  // Get all feedbacks
  getAllFeedbacks: () => api.get('/feedbacks'),
  
  // Get camp feedbacks
  getCampFeedbacks: (campId) => api.get(`/feedbacks/camp/${campId}`),
};

// ========== ANALYTICS SERVICES ==========

export const analyticsAPI = {
  // Participant analytics
  getParticipantAnalytics: () => api.get('/analytics/participant'),
  
  // Organizer analytics
  getOrganizerAnalytics: () => api.get('/analytics/organizer'),
};

// ========== UTILITY FUNCTIONS ==========

export const apiUtils = {
  // Handle API errors
  handleError: (error) => {
    if (error.response) {
      // Server responded with error status
      return error.response.data?.error || 'Server error occurred';
    } else if (error.request) {
      // Network error
      return 'Network error. Please check your connection.';
    } else {
      // Other error
      return 'An unexpected error occurred';
    }
  },

  // Format camp data for display
  formatCampDate: (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Format currency
  formatCurrency: (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  },
};

// ========== CONVENIENCE EXPORTS ==========

// Export individual functions for easier imports
export const getAllCamps = campAPI.getAllCamps;
export const getCampById = campAPI.getCampById;
export const createCamp = campAPI.createCamp;
export const updateCamp = campAPI.updateCamp;
export const deleteCamp = campAPI.deleteCamp;

export const registerForCamp = (campId, registrationData) => 
  registrationAPI.joinCamp({ ...registrationData, campId });
export const getParticipantRegistrations = registrationAPI.getParticipantRegistrations;
export const getOrganizerRegistrations = registrationAPI.getOrganizerRegistrations;
export const updateRegistrationStatus = registrationAPI.updateRegistrationStatus;

export const makePayment = paymentAPI.processPayment;
export const getPaymentHistory = paymentAPI.getPaymentHistory;

export const submitFeedback = feedbackAPI.submitFeedback;
export const getFeedbackForCamp = feedbackAPI.getCampFeedbacks;

export default api;
