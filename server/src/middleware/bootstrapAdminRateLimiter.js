const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');

const bootstrapAdminIpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many admin bootstrap attempts from this IP. Please try again later.'
  }
});

const bootstrapAdminUserRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.userId,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many admin bootstrap attempts for this user. Please try again later.'
  }
});

module.exports = [bootstrapAdminIpRateLimiter, bootstrapAdminUserRateLimiter];
