// Validation middleware for request body
const validateRequiredFields = (requiredFields) => {
    return (req, res, next) => {
        const missingFields = [];

        requiredFields.forEach(field => {
            if (!req.body[field]) {
                missingFields.push(field);
            }
        });

        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields',
                missingFields
            });
        }

        next();
    };
};

// Validation for email format
const validateEmail = (req, res, next) => {
    const { email } = req.body;

    if (email) {
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }
    }

    next();
};

// Validation for password strength
const validatePassword = (req, res, next) => {
    const { password } = req.body;

    if (password) {
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }
    }

    next();
};

// Sanitize input data
const sanitizeInput = (req, res, next) => {
    // Remove any unwanted characters and trim strings
    if (req.body) {
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = req.body[key].trim();
            }
        });
    }
    next();
};

module.exports = {
    validateRequiredFields,
    validateEmail,
    validatePassword,
    sanitizeInput
};