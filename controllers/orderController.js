const Order = require('../models/Order');
const Coupon = require('../models/Coupon');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
    try {
        const { products, couponCode, shippingAddress, paymentMethod } = req.body;

        // Validate input
        if (!products || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Products are required and must be a non-empty array'
            });
        }

        // Validate products
        for (let product of products) {
            if (!product.productId || !product.productName || !product.quantity || !product.price) {
                return res.status(400).json({
                    success: false,
                    message: 'Each product must have productId, productName, quantity, and price'
                });
            }
        }

        // Calculate product totals and overall totals
        const processedProducts = products.map(product => ({
            ...product,
            total: product.quantity * product.price
        }));

        const totalPrice = processedProducts.reduce((total, product) => total + product.total, 0);

        // Create order object
        const orderData = {
            user: req.user.id,
            products: processedProducts,
            totalPrice: totalPrice,
            shippingAddress,
            paymentMethod
        };

        // Apply coupon if provided
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });

            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: 'Coupon not found'
                });
            }

            if (!coupon.isValid()) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon is not valid or has expired'
                });
            }

            orderData.discount = coupon.discount;
            orderData.couponCode = coupon.code;

            // Use the coupon (increment usage count)
            await coupon.use();
        }

        // Calculate discount amount and final price
        const discountAmount = (orderData.totalPrice * (orderData.discount || 0)) / 100;
        orderData.discountAmount = discountAmount;
        orderData.finalPrice = orderData.totalPrice - discountAmount;

        // Create order
        const order = new Order(orderData);
        await order.save();

        // Populate user information
        await order.populate('user', 'name email');

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: {
                order: {
                    id: order._id,
                    user: order.user,
                    products: order.products,
                    totalPrice: order.totalPrice,
                    discount: order.discount,
                    couponCode: order.couponCode,
                    discountAmount: order.discountAmount,
                    finalPrice: order.finalPrice,
                    status: order.status,
                    shippingAddress: order.shippingAddress,
                    paymentMethod: order.paymentMethod,
                    paymentStatus: order.paymentStatus,
                    createdAt: order.createdAt
                }
            }
        });

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating order',
            error: error.message
        });
    }
};

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
const getUserOrders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const orders = await Order.find({ user: req.user.id })
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip);

        const total = await Order.countDocuments({ user: req.user.id });

        res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: {
                orders: orders.map(order => order.getSummary())
            }
        });

    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching orders',
            error: error.message
        });
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate('user', 'name email');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                order
            }
        });

    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching order',
            error: error.message
        });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Valid status is required',
                validStatuses
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: {
                order: order.getSummary()
            }
        });

    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating order status',
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus
};