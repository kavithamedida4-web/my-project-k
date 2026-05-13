/**
 * ============================================
 * BOX BITE - Express Backend Server
 * Secure Authentication System
 * ============================================
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || 'localhost';

// Import database
const { db, initializeTables } = require('./config/database');

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet for security headers
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// ============================================
// STATIC FILES
// ============================================

// Serve static files from parent directory
const staticPath = path.join(__dirname, '..');
app.use(express.static(staticPath));

// ============================================
// API ROUTES
// ============================================

// Import auth routes
const authRoutes = require('./routes/auth');

// API prefix
const apiPrefix = '/api/auth';

// Register routes
app.use(apiPrefix, authRoutes);

// ============================================
// BASIC ROUTES
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Box Bite Authentication Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API status
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    server: 'operational',
    database: 'sqlite3',
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// ============================================
// SERVE HTML PAGES
// ============================================

// Root path serves login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'login.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'login.html'));
});

app.get('/customer-register', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'customer-register.html'));
});

app.get('/provider-register', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'provider-register.html'));
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ============================================
// SERVER STARTUP
// ============================================

const server = app.listen(PORT, HOST, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║  🍱 BOX BITE AUTHENTICATION SERVER   ║');
  console.log('╚════════════════════════════════════════╝\n');
  
  console.log(`✓ Server running at: http://${HOST}:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ API Endpoints: http://${HOST}:${PORT}/api/auth\n`);

  console.log('📋 Available Endpoints:');
  console.log('  POST   /api/auth/register      - Register (customer/provider)');
  console.log('  POST   /api/auth/login         - Login');
  console.log('  GET    /api/auth/profile       - Get user profile (requires auth)');
  console.log('  POST   /api/auth/logout        - Logout');
  console.log('  POST   /api/auth/forgot-password - Request password reset');
  console.log('  POST   /api/auth/verify-email  - Verify email\n');

  console.log('🌐 Frontend Pages:');
  console.log(`  http://${HOST}:${PORT}/login`);
  console.log(`  http://${HOST}:${PORT}/customer-register`);
  console.log(`  http://${HOST}:${PORT}/provider-register\n`);
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGTERM', () => {
  console.log('\n✓ SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('✓ HTTP server closed');
    db.close((err) => {
      if (err) console.error('Database close error:', err);
      else console.log('✓ Database connection closed');
      process.exit(0);
    });
  });
});

process.on('SIGINT', () => {
  console.log('\n✓ SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('✓ HTTP server closed');
    db.close((err) => {
      if (err) console.error('Database close error:', err);
      else console.log('✓ Database connection closed');
      process.exit(0);
    });
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app;
