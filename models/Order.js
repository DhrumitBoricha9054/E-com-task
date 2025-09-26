const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required']
    },
    products: [{
        productId: {
            type: String,
            required: [true, 'Product ID is required']
        },
        productName: {
            type: String,
            required: [true, 'Product name is required']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1']
        },
        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Price cannot be negative']
        },
        total: {
            type: Number
        }
    }],
    totalPrice: {
        type: Number,
        min: [0, 'Total price cannot be negative']
    },
    discount: {
        type: Number,
        default: 0,
        min: [0, 'Discount cannot be negative'],
        max: [100, 'Discount cannot exceed 100%']
    },
    couponCode: {
        type: String,
        default: null
    },
    discountAmount: {
        type: Number,
        default: 0,
        min: [0, 'Discount amount cannot be negative']
    },
    finalPrice: {
        type: Number,
        min: [0, 'Final price cannot be negative']
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    shippingAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: { type: String, default: 'India' }
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'upi', 'netbanking', 'cod'],
        default: 'cod'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Ensure calculations are done if not already set
orderSchema.pre('save', function (next) {
    // Only calculate if values are not already set
    if (!this.totalPrice && this.products && this.products.length > 0) {
        this.totalPrice = this.products.reduce((total, product) => {
            if (!product.total) {
                product.total = product.quantity * product.price;
            }
            return total + product.total;
        }, 0);
    }

    // Calculate discount amount and final price if not set
    if (this.finalPrice === undefined) {
        this.discountAmount = this.discountAmount || (this.totalPrice * (this.discount || 0)) / 100;
        this.finalPrice = this.totalPrice - this.discountAmount;
    }

    next();
});

// Get order summary
orderSchema.methods.getSummary = function () {
    return {
        orderId: this._id,
        user: this.user,
        totalItems: this.products.length,
        totalPrice: this.totalPrice,
        discount: this.discount,
        discountAmount: this.discountAmount,
        finalPrice: this.finalPrice,
        status: this.status,
        createdAt: this.createdAt
    };
};

module.exports = mongoose.model('Order', orderSchema);