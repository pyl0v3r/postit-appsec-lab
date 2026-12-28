const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const loginRateLimiter = require('../middleware/loginRateLimiter');
const auth = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorizeRoles');

router.post('/register', authController.register);
router.post('/login', loginRateLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.getCurrentUser);
router.post('/bootstrap-admin', auth, authController.bootstrapAdmin);
router.get('/users', auth, authorizeRoles('admin'), authController.listUsers);
router.patch('/users/:userId/role', auth, authorizeRoles('admin'), authController.updateUserRole);
router.get('/:userId', auth, authController.getCurrentUser);

module.exports = router;
