const { UnauthorizedError } = require('../../core/errors');

module.exports = function requireAdmin(req, res, next) {
  if (req.user?.role !== 'ADMIN') {
    return next(new UnauthorizedError('Admin access required'));
  }
  next();
};
