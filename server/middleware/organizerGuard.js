const ApiError = require('../utils/apiError');

/**
 * Ensures user is an Administrator or an Approved Organizer
 */
const requireApprovedOrganizer = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Unauthorized. Please sign in first.'));
  }

  // Admins bypass organizer verification check
  if (req.user.role === 'admin') {
    return next();
  }

  if (
    req.user.role === 'organizer' &&
    req.user.organizerApplication?.status === 'approved'
  ) {
    return next();
  }

  return next(
    new ApiError(
      403,
      'Organizer privileges required. Your organizer verification application must be approved by an administrator before publishing events.'
    )
  );
};

module.exports = { requireApprovedOrganizer };
