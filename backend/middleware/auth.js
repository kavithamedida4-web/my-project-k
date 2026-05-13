/**
 * Authentication Middleware
 * Handles JWT token verification and role-based access
 */

const jwt = require('jsonwebtoken');

/**
 * Verify JWT token and attach user to request
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
        code: 'TOKEN_EXPIRED'
      });
    }

    return res.status(403).json({
      success: false,
      message: 'Invalid access token'
    });
  }
};

/**
 * Role-based access control middleware
 * @param {string|array} allowedRoles - Role(s) that are allowed
 */
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${roles.join(', ')}`
      });
    }

    next();
  };
};

/**
 * Optional authentication - tries to verify token but doesn't fail if absent
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Token is invalid but we continue anyway
      console.log('Invalid optional token:', err.message);
    }
  }

  next();
};

/**
 * Check if user is authenticated (middleware)
 */
const isAuthenticated = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }
  next();
};

/**
 * Customer-only access
 */
const customerOnly = authorize('customer');

/**
 * Provider-only access
 */
const providerOnly = authorize('provider');

/**
 * Admin-only access (can be implemented later)
 */
const adminOnly = authorize('admin');

/**
 * Validate request body
 */
const validateRequest = (requiredFields) => {
  return (req, res, next) => {
    const missing = [];

    requiredFields.forEach(field => {
      if (!req.body[field]) {
        missing.push(field);
      }
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missing: missing
      });
    }

    next();
  };
};

/**
 * Sanitize request body
 */
const sanitizeRequest = (req, res, next) => {
  // Remove dangerous fields
  const dangerousFields = ['__proto__', 'constructor', 'prototype'];
  
  dangerousFields.forEach(field => {
    delete req.body[field];
  });

  // Trim string values
  Object.keys(req.body).forEach(key => {
    if (typeof req.body[key] === 'string') {
      req.body[key] = req.body[key].trim();
    }
  });

  next();
};

/**
 * Rate limiting for login attempts
 */
const loginRateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = {};

  return (req, res, next) => {
    const identifier = req.body.email || req.ip;
    const now = Date.now();

    if (!attempts[identifier]) {
      attempts[identifier] = [];
    }

    // Remove old attempts outside the window
    attempts[identifier] = attempts[identifier].filter(time => now - time < windowMs);

    if (attempts[identifier].length >= maxAttempts) {
      return res.status(429).json({
        success: false,
        message: 'Too many login attempts. Please try again later.',
        retryAfter: Math.ceil((attempts[identifier][0] + windowMs - now) / 1000)
      });
    }

    attempts[identifier].push(now);
    next();
  };
};

module.exports = {
  authenticateToken,
  authorize,
  optionalAuth,
  isAuthenticated,
  customerOnly,
  providerOnly,
  adminOnly,
  validateRequest,
  sanitizeRequest,
  loginRateLimit
};
