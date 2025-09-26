const express = require('express');
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validateRequiredFields, validateEmail, validatePassword, sanitizeInput } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register',
    sanitizeInput,
    validateRequiredFields(['name', 'email', 'password']),
    validateEmail,
    validatePassword,
    registerUser
);

// @route   POST /api/auth/login  
// @desc    Login user
// @access  Public
router.post('/login',
    sanitizeInput,
    validateRequiredFields(['email', 'password']),
    validateEmail,
    loginUser
);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', auth, getUserProfile);

module.exports = router;