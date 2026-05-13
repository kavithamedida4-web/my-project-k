/**
 * Input Validation Middleware
 * Provides utilities for validating user input
 */

const validator = require('validator');

/**
 * Validate email format
 */
const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return false;
  }
  return validator.isEmail(email.toLowerCase());
};

/**
 * Validate password strength
 * Requirements: Min 8 chars, uppercase, lowercase, number, special character
 */
const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return false;
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Validate phone number (basic international format)
 */
const validatePhone = (phone) => {
  if (!phone || typeof phone !== 'string') {
    return false;
  }

  // Remove common separators
  const cleanPhone = phone.replace(/[\s\-\(\)\.+]/g, '');
  
  // Should have 10+ digits
  return /^\d{10,}$/.test(cleanPhone);
};

/**
 * Validate name
 */
const validateName = (name, minLength = 3, maxLength = 100) => {
  if (!name || typeof name !== 'string') {
    return false;
  }

  const trimmedName = name.trim();
  
  if (trimmedName.length < minLength || trimmedName.length > maxLength) {
    return false;
  }

  // Allow letters, spaces, hyphens, apostrophes
  return /^[a-zA-Z\s\-']+$/.test(trimmedName);
};

/**
 * Validate address
 */
const validateAddress = (address, minLength = 10, maxLength = 500) => {
  if (!address || typeof address !== 'string') {
    return false;
  }

  const trimmedAddress = address.trim();
  return trimmedAddress.length >= minLength && trimmedAddress.length <= maxLength;
};

/**
 * Validate business registration number
 */
const validateRegistrationNumber = (regNumber) => {
  if (!regNumber || typeof regNumber !== 'string') {
    return false;
  }

  const trimmed = regNumber.trim();
  return trimmed.length >= 3 && trimmed.length <= 50;
};

/**
 * Validate array of preferences/specialties
 */
const validateArray = (arr, minItems = 1, maxItems = 10) => {
  if (!Array.isArray(arr)) {
    return false;
  }

  return arr.length >= minItems && arr.length <= maxItems;
};

/**
 * Middleware: Validate customer registration
 */
const validateCustomerRegistration = (req, res, next) => {
  const { fullname, email, phone, address, password, preferences } = req.body;
  const errors = {};

  // Validate fullname
  if (!validateName(fullname)) {
    errors.fullname = 'Name must be 3-100 characters with only letters, spaces, hyphens, and apostrophes';
  }

  // Validate email
  if (!validateEmail(email)) {
    errors.email = 'Please provide a valid email address';
  }

  // Validate phone
  if (!validatePhone(phone)) {
    errors.phone = 'Please provide a valid phone number (10+ digits)';
  }

  // Validate address
  if (!validateAddress(address)) {
    errors.address = 'Address must be between 10-500 characters';
  }

  // Validate password
  if (!validatePassword(password)) {
    errors.password = 'Password must be 8+ chars with uppercase, lowercase, number, and special character (@$!%*?&)';
  }

  // Validate preferences (optional but if provided, validate)
  if (preferences && !Array.isArray(preferences)) {
    errors.preferences = 'Preferences must be an array';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

/**
 * Middleware: Validate provider registration
 */
const validateProviderRegistration = (req, res, next) => {
  const {
    businessName,
    businessEmail,
    businessPhone,
    registrationNumber,
    kitchenLocation,
    specialties,
    availability,
    ownerName,
    ownerPhone,
    password
  } = req.body;

  const errors = {};

  // Validate business name
  if (!validateName(businessName, 3, 150)) {
    errors.businessName = 'Business name must be 3-150 characters';
  }

  // Validate business email
  if (!validateEmail(businessEmail)) {
    errors.businessEmail = 'Please provide a valid business email address';
  }

  // Validate business phone
  if (!validatePhone(businessPhone)) {
    errors.businessPhone = 'Please provide a valid phone number (10+ digits)';
  }

  // Validate registration number
  if (!validateRegistrationNumber(registrationNumber)) {
    errors.registrationNumber = 'Registration number must be 3-50 characters';
  }

  // Validate kitchen location
  if (!validateAddress(kitchenLocation, 10, 500)) {
    errors.kitchenLocation = 'Kitchen location must be between 10-500 characters';
  }

  // Validate specialties
  if (!validateArray(specialties, 1, 10)) {
    errors.specialties = 'Please select at least one specialty';
  }

  // Validate availability
  if (!availability || availability.trim().length < 5) {
    errors.availability = 'Please provide valid operating hours';
  }

  // Validate owner name
  if (!validateName(ownerName)) {
    errors.ownerName = 'Owner name must be 3-100 characters';
  }

  // Validate owner phone
  if (!validatePhone(ownerPhone)) {
    errors.ownerPhone = 'Please provide a valid phone number (10+ digits)';
  }

  // Validate password
  if (!validatePassword(password)) {
    errors.password = 'Password must be 8+ chars with uppercase, lowercase, number, and special character';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

/**
 * Middleware: Validate login
 */
const validateLogin = (req, res, next) => {
  const { email, password, role } = req.body;
  const errors = {};

  if (!validateEmail(email)) {
    errors.email = 'Invalid email address';
  }

  if (!password || password.length === 0) {
    errors.password = 'Password is required';
  }

  if (!['customer', 'provider'].includes(role)) {
    errors.role = 'Invalid role specified';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

/**
 * Sanitize user input to prevent XSS
 */
const sanitizeInput = (data) => {
  const sanitized = {};

  Object.keys(data).forEach(key => {
    const value = data[key];

    if (typeof value === 'string') {
      // Remove potentially dangerous characters and trim
      sanitized[key] = validator.escape(value.trim());
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(item => 
        typeof item === 'string' ? validator.escape(item.trim()) : item
      );
    } else {
      sanitized[key] = value;
    }
  });

  return sanitized;
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  validateName,
  validateAddress,
  validateRegistrationNumber,
  validateArray,
  validateCustomerRegistration,
  validateProviderRegistration,
  validateLogin,
  sanitizeInput
};
