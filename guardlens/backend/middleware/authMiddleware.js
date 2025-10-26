const jwt = require('jsonwebtoken');
const User = require('../models/user');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, 'your_jwt_secret');

            // Get user from the token (excluding the password)
            req.user = await User.findById(decoded.user.id).select('-password');
            
            if (!req.user) {
                return res.status(401).json({ msg: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ msg: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ msg: 'Not authorized, no token' });
    }
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ msg: 'Not authorized as an admin' });
    }
};

const isItManager = (req, res, next) => {
    if (req.user && req.user.role === 'it_manager') {
        next();
    } else {
        res.status(403).json({ msg: 'Not authorized as an IT Manager' });
    }
};

// This export block is the key part that makes the functions available.
module.exports = { protect, isAdmin, isItManager };

