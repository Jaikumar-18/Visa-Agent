const express = require('express');
const router = express.Router();
const {
  login,
  getSession,
  refreshAccessToken,
  logout
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');

// Public routes
router.post('/login', authRateLimiter, login);
router.post('/refresh', refreshAccessToken);

// Protected routes
router.get('/session', authenticate, getSession);
router.post('/logout', authenticate, logout);

module.exports = router;
