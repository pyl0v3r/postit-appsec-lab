const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const loginRateLimiter = require('../middleware/loginRateLimiter');
const auth = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', loginRateLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.getCurrentUser);
router.get('/:userId', auth, authController.getCurrentUser);

module.exports = router;
