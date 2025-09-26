const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Coupon code is required'],
        unique: true,
        uppercase: true,
        trim: true,
        minlength: [3, 'Coupon code must be at least 3 characters long'],
        maxlength: [20, 'Coupon code cannot exceed 20 characters']
    },
    discount: {
        type: Number,
        required: [true, 'Discount amount is required'],
        min: [1, 'Discount must be at least 1%'],
        max: [100, 'Discount cannot exceed 100%']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Creator is required']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiryDate: {
        type: Date,
        default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    },
    usageLimit: {
        type: Number,
        default: 100
    },
    usedCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Check if coupon is valid
couponSchema.methods.isValid = function () {
    return this.isActive &&
        this.expiryDate > new Date() &&
        this.usedCount < this.usageLimit;
};

// Apply coupon usage
couponSchema.methods.use = function () {
    this.usedCount += 1;
    return this.save();
};

module.exports = mongoose.model('Coupon', couponSchema);