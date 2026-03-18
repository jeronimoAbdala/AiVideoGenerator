const jwt = require('jsonwebtoken');
const config = require('../../core/config');
const { UnauthorizedError } = require('../../core/errors');

module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing Bearer token'));
  }

  const token = header.slice(7);
  try {
    req.admin = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
};
