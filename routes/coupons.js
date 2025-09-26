const express = require('express');
const { createCoupon, applyCoupon, getUserCoupons } = require('../controllers/couponController');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/coupons
// @desc    Create a new coupon
// @access  Private (logged-in users)
router.post('/', auth, createCoupon);

// @route   POST /api/coupons/apply
// @desc    Apply coupon and get discounted total
// @access  Private
router.post('/apply', auth, applyCoupon);

// @route   GET /api/coupons
// @desc    Get all coupons created by user
// @access  Private
router.get('/', auth, getUserCoupons);

module.exports = router;