const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  message: {
    message: 'Too many registration attempts. Please try again later.'
  }
});
