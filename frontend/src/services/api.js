import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Base URL for API
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor to include token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getProfile: () => api.get('/auth/profile'),
};

// Coupon API calls
export const couponAPI = {
    create: (couponData) => api.post('/coupons', couponData),
    apply: (couponData) => api.post('/coupons/apply', couponData),
    getUserCoupons: () => api.get('/coupons'),
};

// Order API calls
export const orderAPI = {
    create: (orderData) => api.post('/orders', orderData),
    getUserOrders: (page = 1, limit = 10) => api.get(`/orders?page=${page}&limit=${limit}`),
    getById: (orderId) => api.get(`/orders/${orderId}`),
    updateStatus: (orderId, status) => api.put(`/orders/${orderId}/status`, { status }),
};

// Token utilities
export const tokenUtils = {
    setToken: (token) => {
        localStorage.setItem('token', token);
    },
    getToken: () => {
        return localStorage.getItem('token');
    },
    removeToken: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    decodeToken: (token) => {
        try {
            return jwtDecode(token);
        } catch (error) {
            console.error('Invalid token:', error);
            return null;
        }
    },
    isTokenValid: (token) => {
        try {
            const decoded = jwtDecode(token);
            return decoded.exp * 1000 > Date.now();
        } catch (error) {
            return false;
        }
    },
};

// User utilities
export const userUtils = {
    setUser: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
    },
    getUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    removeUser: () => {
        localStorage.removeItem('user');
    },
};

export default api;