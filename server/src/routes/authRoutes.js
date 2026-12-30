const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const loginRateLimiter = require('../middleware/loginRateLimiter');
const registrationRateLimiter = require('../middleware/registrationRateLimiter');
const bootstrapAdminRateLimiter = require('../middleware/bootstrapAdminRateLimiter');
const auth = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorizeRoles');

router.post('/register', registrationRateLimiter, authController.register);
router.post('/login', loginRateLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.getCurrentUser);
router.get('/bootstrap-status', auth, authController.getBootstrapStatus);
router.post('/bootstrap-admin', auth, ...bootstrapAdminRateLimiter, authController.bootstrapAdmin);
router.get('/users', auth, authorizeRoles('admin'), authController.listUsers);
router.patch('/users/:userId/role', auth, authorizeRoles('admin'), authController.updateUserRole);
router.get('/:userId', auth, authController.getCurrentUser);

module.exports = router;
