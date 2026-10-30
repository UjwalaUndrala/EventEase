const ApiError = require('../utils/apiError');

/**
 * Authorize specific roles
 * @param  {...string} roles - e.g. 'admin', 'organizer'
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Unauthorized. Please sign in first.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access forbidden: Role '${req.user.role}' does not have sufficient permission for this resource.`
        )
      );
    }

    next();
  };
};

module.exports = { authorize };
