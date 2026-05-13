/**
 * Authentication Routes
 * Handles all authentication-related endpoints
 */

const express = require('express');
const router = express.Router();

const {
  registerCustomer,
  registerProvider,
  login,
  getProfile,
  logout,
  verifyEmail,
  requestPasswordReset
} = require('../controllers/authController');

const {
  validateCustomerRegistration,
  validateProviderRegistration,
  validateLogin
} = require('../middleware/validation');

const {
  authenticateToken,
  loginRateLimit
} = require('../middleware/auth');

/**
 * Public Routes
 */

// Registration endpoint that handles both customer and provider
router.post('/register', async (req, res, next) => {
  const role = req.body.role;

  if (role === 'customer') {
    return validateCustomerRegistration(req, res, () => registerCustomer(req, res));
  } else if (role === 'provider') {
    return validateProviderRegistration(req, res, () => registerProvider(req, res));
  } else {
    return res.status(400).json({
      success: false,
      message: 'Invalid role specified. Must be "customer" or "provider"'
    });
  }
});

// Login (with rate limiting)
router.post(
  '/login',
  loginRateLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  validateLogin,
  login
);

// Request password reset
router.post('/forgot-password', requestPasswordReset);

// Verify email (token-based)
router.post('/verify-email', verifyEmail);

/**
 * Protected Routes
 */

// Get user profile
router.get('/profile', authenticateToken, getProfile);

// Logout
router.post('/logout', authenticateToken, logout);

module.exports = router;
