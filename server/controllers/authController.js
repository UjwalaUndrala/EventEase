const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { sendResponse } = require('../utils/apiResponse');

/**
 * Generate standard JWT token for authenticated session
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'eventease_jwt_secret_dev_key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register a new student account
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, college, department, phone } = req.body;

    if (!name || !email || !password || !college) {
      return next(new ApiError(400, 'Please provide name, email, password, and college.'));
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return next(new ApiError(400, 'An account with this email address already exists.'));
    }

    // Security Invariant: Public registration ALWAYS creates a student role.
    // Client-supplied roles or status flags are strictly ignored.
    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      college,
      department: department || '',
      phone: phone || '',
      role: 'student',
      organizerApplication: { status: 'none' }
    });

    const token = generateToken(user._id);

    return sendResponse(res, 201, 'Student account registered successfully.', {
      token,
      user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ApiError(400, 'Please enter email and password.'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password credentials.'));
    }

    if (!user.isActive) {
      return next(new ApiError(403, 'Account is deactivated. Please contact an administrator.'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password credentials.'));
    }

    const token = generateToken(user._id);

    return sendResponse(res, 200, 'Login successful.', {
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    return sendResponse(res, 200, 'User profile fetched successfully.', {
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, college, department, phone, avatar } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (name) user.name = name;
    if (college) user.college = college;
    if (department !== undefined) user.department = department;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    return sendResponse(res, 200, 'Profile updated successfully.', {
      user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile
};
