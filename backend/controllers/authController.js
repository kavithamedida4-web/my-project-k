/**
 * Authentication Controller
 * Handles user registration, login, and token generation
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getOne, run } = require('../config/database');
const { sanitizeInput } = require('../middleware/validation');

/**
 * Generate JWT token
 */
const generateToken = (user, role, rememberMe = false) => {
  const expiresIn = rememberMe ? '90d' : process.env.JWT_EXPIRE || '30d';
  
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email || user.business_email,
      role: role,
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET,
    { expiresIn }
  );

  return token;
};

/**
 * Register new customer
 */
const registerCustomer = async (req, res) => {
  try {
    const {
      fullname,
      email,
      phone,
      address,
      password,
      preferences = []
    } = req.body;

    // Sanitize input
    const sanitized = sanitizeInput({
      fullname,
      email: email.toLowerCase(),
      phone,
      address,
      preferences
    });

    // Check if email already exists
    const existingCustomer = await getOne(
      'SELECT id FROM customers WHERE email = ?',
      [sanitized.email]
    );

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered. Please try logging in.'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.SALT_ROUNDS) || 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create customer
    const customerId = uuidv4();
    const preferencesJson = JSON.stringify(sanitized.preferences);

    await run(
      `INSERT INTO customers (id, fullname, email, phone, address, preferences, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customerId, sanitized.fullname, sanitized.email, sanitized.phone, sanitized.address, preferencesJson, passwordHash]
    );

    // Log successful registration
    console.log(`✓ Customer registered: ${sanitized.email}`);

    return res.status(201).json({
      success: true,
      message: 'Customer account created successfully!',
      userId: customerId
    });
  } catch (error) {
    console.error('Customer registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

/**
 * Register new food provider
 */
const registerProvider = async (req, res) => {
  try {
    const {
      businessName,
      businessEmail,
      businessPhone,
      registrationNumber,
      kitchenLocation,
      specialties,
      hygieneCert,
      availability,
      ownerName,
      ownerPhone,
      password
    } = req.body;

    // Sanitize input
    const sanitized = sanitizeInput({
      businessName,
      businessEmail: businessEmail.toLowerCase(),
      businessPhone,
      registrationNumber,
      kitchenLocation,
      specialties,
      availability,
      ownerName,
      ownerPhone
    });

    // Check if email already exists
    const existingProvider = await getOne(
      'SELECT id FROM providers WHERE business_email = ?',
      [sanitized.businessEmail]
    );

    if (existingProvider) {
      return res.status(409).json({
        success: false,
        message: 'Business email already registered.'
      });
    }

    // Check if registration number already exists
    const existingRegistration = await getOne(
      'SELECT id FROM providers WHERE registration_number = ?',
      [sanitized.registrationNumber]
    );

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: 'Registration number already in use.'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.SALT_ROUNDS) || 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create provider
    const providerId = uuidv4();
    const specialtiesJson = JSON.stringify(sanitized.specialties);

    await run(
      `INSERT INTO providers 
       (id, business_name, business_email, business_phone, registration_number, 
        kitchen_location, specialties, hygiene_certified, availability, 
        owner_name, owner_phone, password_hash, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        providerId,
        sanitized.businessName,
        sanitized.businessEmail,
        sanitized.businessPhone,
        sanitized.registrationNumber,
        sanitized.kitchenLocation,
        specialtiesJson,
        hygieneCert ? 1 : 0,
        sanitized.availability,
        sanitized.ownerName,
        sanitized.ownerPhone,
        passwordHash
      ]
    );

    // Log successful registration
    console.log(`✓ Provider registered: ${sanitized.businessEmail}`);

    return res.status(201).json({
      success: true,
      message: 'Provider account created successfully! Your account is pending verification.',
      providerId: providerId
    });
  } catch (error) {
    console.error('Provider registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

/**
 * Login user (customer or provider)
 */
const login = async (req, res) => {
  try {
    const { email: inputEmail, password, role, rememberMe } = req.body;

    const sanitizedEmail = inputEmail.toLowerCase();

    // Determine which table to query
    const table = role === 'provider' ? 'providers' : 'customers';
    const emailField = role === 'provider' ? 'business_email' : 'email';

    // Find user
    const user = await getOne(
      `SELECT * FROM ${table} WHERE ${emailField} = ?`,
      [sanitizedEmail]
    );

    if (!user) {
      // Log failed attempt
      await run(
        'INSERT INTO login_attempts (email, user_type, ip_address, success) VALUES (?, ?, ?, 0)',
        [sanitizedEmail, role]
      );

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      // Log failed attempt
      await run(
        'INSERT INTO login_attempts (email, user_type, ip_address, success) VALUES (?, ?, ?, 0)',
        [sanitizedEmail, role]
      );

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if provider is verified (optional - can be removed for testing)
    // if (role === 'provider' && !user.is_verified) {
    //   return res.status(403).json({
    //     success: false,
    //     message: 'Your account is pending verification. Please wait.'
    //   });
    // }

    // Generate token
    const token = generateToken(user, role, rememberMe);

    // Update last login
    await run(
      `UPDATE ${table} SET last_login = CURRENT_TIMESTAMP WHERE id = ?`,
      [user.id]
    );

    // Log successful login
    await run(
      'INSERT INTO login_attempts (email, user_type, ip_address, success) VALUES (?, ?, ?, 1)',
      [sanitizedEmail, role]
    );

    console.log(`✓ User logged in: ${sanitizedEmail} (${role})`);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token: token,
      userId: user.id,
      role: role,
      user: {
        id: user.id,
        name: user.fullname || user.business_name,
        email: user.email || user.business_email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const role = req.user.role;

    const table = role === 'provider' ? 'providers' : 'customers';

    const user = await getOne(
      `SELECT * FROM ${table} WHERE id = ?`,
      [userId]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove password hash from response
    delete user.password_hash;

    return res.status(200).json({
      success: true,
      user: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile'
    });
  }
};

/**
 * Logout user (optional - mainly for frontend)
 */
const logout = async (req, res) => {
  try {
    // Since we're using stateless JWT, logout would mainly be frontend clearing localStorage
    // But we can optionally track sessions in DB

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
};

/**
 * Verify email (placeholder for email verification)
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    // This would normally verify the email token
    // For now, just return success

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Email verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Email verification failed'
    });
  }
};

/**
 * Request password reset
 */
const requestPasswordReset = async (req, res) => {
  try {
    const { email, role } = req.body;

    const table = role === 'provider' ? 'providers' : 'customers';
    const emailField = role === 'provider' ? 'business_email' : 'email';

    const user = await getOne(
      `SELECT id FROM ${table} WHERE ${emailField} = ?`,
      [email.toLowerCase()]
    );

    if (user) {
      // Generate reset token (in real app, send via email)
      const resetToken = uuidv4();
      const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

      await run(
        'INSERT INTO password_resets (id, user_id, user_type, token, expires_at) VALUES (?, ?, ?, ?, ?)',
        [uuidv4(), user.id, role, resetToken, expiresAt.toISOString()]
      );

      // In production, send email with reset link
      console.log(`✓ Password reset requested for: ${email}`);
    }

    // Always return success for security (don't reveal if email exists)
    return res.status(200).json({
      success: true,
      message: 'If email exists, password reset instructions have been sent.'
    });
  } catch (error) {
    console.error('Password reset request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Password reset request failed'
    });
  }
};

module.exports = {
  registerCustomer,
  registerProvider,
  login,
  getProfile,
  logout,
  verifyEmail,
  requestPasswordReset,
  generateToken
};
