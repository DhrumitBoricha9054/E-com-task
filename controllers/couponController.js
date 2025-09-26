const Coupon = require('../models/Coupon');

// @desc    Create a new coupon
// @route   POST /api/coupons
// @access  Private (logged-in users)
const createCoupon = async (req, res) => {
    try {
        const { code, discount } = req.body;

        // Validate input
        if (!code || !discount) {
            return res.status(400).json({
                success: false,
                message: 'Coupon code and discount are required'
            });
        }

        // Check if coupon code already exists
        const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (existingCoupon) {
            return res.status(400).json({
                success: false,
                message: 'Coupon code already exists'
            });
        }

        // Create new coupon
        const coupon = new Coupon({
            code: code.toUpperCase(),
            discount,
            createdBy: req.user.id
        });

        await coupon.save();
        await coupon.populate('createdBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Coupon created successfully',
            data: {
                coupon: {
                    id: coupon._id,
                    code: coupon.code,
                    discount: coupon.discount,
                    isActive: coupon.isActive,
                    expiryDate: coupon.expiryDate,
                    usageLimit: coupon.usageLimit,
                    usedCount: coupon.usedCount,
                    createdBy: coupon.createdBy,
                    createdAt: coupon.createdAt
                }
            }
        });

    } catch (error) {
        console.error('Create coupon error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating coupon',
            error: error.message
        });
    }
};

// @desc    Apply coupon and calculate discount
// @route   POST /api/coupons/apply
// @access  Private
const applyCoupon = async (req, res) => {
    try {
        const { code, totalPrice } = req.body;

        // Validate input
        if (!code || !totalPrice) {
            return res.status(400).json({
                success: false,
                message: 'Coupon code and total price are required'
            });
        }

        if (totalPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Total price must be greater than 0'
            });
        }

        // Find coupon
        const coupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: 'Coupon not found'
            });
        }

        // Check if coupon is valid
        if (!coupon.isValid()) {
            let reason = 'Coupon is not valid';
            if (!coupon.isActive) reason = 'Coupon is inactive';
            else if (coupon.expiryDate <= new Date()) reason = 'Coupon has expired';
            else if (coupon.usedCount >= coupon.usageLimit) reason = 'Coupon usage limit exceeded';

            return res.status(400).json({
                success: false,
                message: reason
            });
        }

        // Calculate discount
        const discountAmount = (totalPrice * coupon.discount) / 100;
        const finalPrice = totalPrice - discountAmount;

        res.status(200).json({
            success: true,
            message: 'Coupon applied successfully',
            data: {
                coupon: {
                    code: coupon.code,
                    discount: coupon.discount
                },
                originalPrice: totalPrice,
                discountAmount: parseFloat(discountAmount.toFixed(2)),
                finalPrice: parseFloat(finalPrice.toFixed(2)),
                savings: parseFloat(discountAmount.toFixed(2))
            }
        });

    } catch (error) {
        console.error('Apply coupon error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error applying coupon',
            error: error.message
        });
    }
};

// @desc    Get all coupons created by user
// @route   GET /api/coupons
// @access  Private
const getUserCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find({ createdBy: req.user.id })
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: coupons.length,
            data: {
                coupons: coupons.map(coupon => ({
                    id: coupon._id,
                    code: coupon.code,
                    discount: coupon.discount,
                    isActive: coupon.isActive,
                    expiryDate: coupon.expiryDate,
                    usageLimit: coupon.usageLimit,
                    usedCount: coupon.usedCount,
                    createdAt: coupon.createdAt,
                    isValid: coupon.isValid()
                }))
            }
        });

    } catch (error) {
        console.error('Get coupons error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching coupons',
            error: error.message
        });
    }
};

module.exports = {
    createCoupon,
    applyCoupon,
    getUserCoupons
};