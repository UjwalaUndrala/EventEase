const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

const protect = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new ApiError(401, 'Authentication token missing. Please sign in.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventease_jwt_secret_dev_key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new ApiError(401, 'User associated with this token no longer exists.'));
    }

    if (!user.isActive) {
      return next(new ApiError(403, 'Your account has been deactivated. Contact administration.'));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Invalid or expired token. Please sign in again.'));
    }
    next(error);
  }
};

module.exports = { protect };
