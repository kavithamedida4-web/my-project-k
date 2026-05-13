/**
 * Form Validation Utilities for Box Bite Authentication System
 * Provides reusable validation functions for all forms
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email || email.trim() === '') {
    return 'Email is required';
  }
  
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  
  return null;
}

/**
 * Validate password strength
 * Requirements: Min 8 chars, uppercase, lowercase, number, special char
 * @param {string} password - Password to validate
 * @returns {string|null} - Error message or null if valid
 */
function validatePassword(password) {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  
  if (!password || password === '') {
    return 'Password is required';
  }
  
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  
  if (!passwordRegex.test(password)) {
    return 'Password must contain uppercase, lowercase, number, and special character (@$!%*?&)';
  }
  
  return null;
}

/**
 * Validate phone number
 * @param {string} phone - Phone number to validate
 * @returns {string|null} - Error message or null if valid
 */
function validatePhone(phone) {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  
  if (!phone || phone.trim() === '') {
    return 'Phone number is required';
  }
  
  if (!phoneRegex.test(phone)) {
    return 'Please enter a valid phone number (at least 10 digits)';
  }
  
  return null;
}

/**
 * Validate full name
 * @param {string} name - Name to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateName(name) {
  if (!name || name.trim() === '') {
    return 'Name is required';
  }
  
  if (name.trim().length < 3) {
    return 'Name must be at least 3 characters long';
  }
  
  if (!/^[a-zA-Z\s\-']+$/.test(name)) {
    return 'Name can only contain letters, spaces, hyphens, and apostrophes';
  }
  
  return null;
}

/**
 * Validate address
 * @param {string} address - Address to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateAddress(address) {
  if (!address || address.trim() === '') {
    return 'Address is required';
  }
  
  if (address.trim().length < 10) {
    return 'Please enter a complete address';
  }
  
  return null;
}

/**
 * Check password match
 * @param {string} password - Password
 * @param {string} confirmPassword - Confirmation password
 * @returns {string|null} - Error message or null if match
 */
function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  
  return null;
}

/**
 * Validate text field (generic)
 * @param {string} value - Value to validate
 * @param {string} fieldName - Name of field
 * @param {number} minLength - Minimum length
 * @returns {string|null} - Error message or null if valid
 */
function validateTextField(value, fieldName, minLength = 3) {
  if (!value || value.trim() === '') {
    return `${fieldName} is required`;
  }
  
  if (value.trim().length < minLength) {
    return `${fieldName} must be at least ${minLength} characters`;
  }
  
  return null;
}

/**
 * Validate business registration number
 * @param {string} regNumber - Registration number
 * @returns {string|null} - Error message or null if valid
 */
function validateRegistrationNumber(regNumber) {
  if (!regNumber || regNumber.trim() === '') {
    return 'Business registration number is required';
  }
  
  if (regNumber.trim().length < 3) {
    return 'Please provide a valid registration number';
  }
  
  return null;
}

/**
 * Validate that at least one checkbox is selected
 * @param {NodeList} checkboxes - Checkboxes to validate
 * @param {string} fieldName - Name of field
 * @returns {string|null} - Error message or null if valid
 */
function validateCheckboxGroup(checkboxes, fieldName) {
  const checked = Array.from(checkboxes).some(cb => cb.checked);
  
  if (!checked) {
    return `Please select at least one ${fieldName}`;
  }
  
  return null;
}

/**
 * Validate single checkbox
 * @param {HTMLElement} checkbox - Checkbox element
 * @param {string} fieldName - Name of field
 * @returns {string|null} - Error message or null if valid
 */
function validateCheckbox(checkbox, fieldName) {
  if (!checkbox.checked) {
    return `You must agree to ${fieldName}`;
  }
  
  return null;
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {string|null} - Error message or null if valid
 */
function validateURL(url) {
  try {
    new URL(url);
    return null;
  } catch (e) {
    return 'Please enter a valid URL';
  }
}

/**
 * Validate timezone/operating hours format
 * @param {string} hours - Hours string
 * @returns {string|null} - Error message or null if valid
 */
function validateOperatingHours(hours) {
  if (!hours || hours.trim() === '') {
    return 'Operating hours are required';
  }
  
  if (hours.trim().length < 5) {
    return 'Please provide complete operating hours';
  }
  
  return null;
}

/**
 * Sanitize input to prevent XSS
 * @param {string} input - Input to sanitize
 * @returns {string} - Sanitized string
 */
function sanitizeInput(input) {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

/**
 * Format phone number for display
 * @param {string} phone - Phone number
 * @returns {string} - Formatted phone number
 */
function formatPhoneNumber(phone) {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length <= 3) return cleaned;
  if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
}

/**
 * Check password strength and return score
 * @param {string} password - Password to check
 * @returns {object} - {strength: string, score: number, suggestions: array}
 */
function checkPasswordStrength(password) {
  let score = 0;
  const suggestions = [];
  
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@$!%*?&]/.test(password)) score++;
  
  if (score < 2) {
    suggestions.push('Use at least 12 characters');
    suggestions.push('Include uppercase and lowercase letters');
  }
  if (!/\d/.test(password)) suggestions.push('Add numbers');
  if (!/[@$!%*?&]/.test(password)) suggestions.push('Add special characters');
  
  const strengths = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  
  return {
    strength: strengths[Math.min(score, 5)],
    score: score,
    suggestions: suggestions
  };
}

/**
 * Validate email format (async - can be extended to check if email exists)
 * @param {string} email - Email to validate
 * @returns {Promise<object>} - {valid: boolean, message: string}
 */
async function validateEmailAsync(email) {
  const basicValidation = validateEmail(email);
  
  if (basicValidation) {
    return {
      valid: false,
      message: basicValidation
    };
  }
  
  // Here you could add server-side checking
  // const response = await fetch(`/api/auth/check-email?email=${email}`);
  // const data = await response.json();
  // return { valid: data.available, message: data.message };
  
  return {
    valid: true,
    message: 'Email is valid'
  };
}

/**
 * Get all form validation errors
 * @param {HTMLFormElement} form - Form element
 * @returns {object} - Map of field names to error messages
 */
function getFormValidationErrors(form) {
  const errors = {};
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    if (input.hasAttribute('required')) {
      const trimmedValue = input.value.trim();
      
      if (!trimmedValue) {
        errors[input.id] = `${input.labels[0]?.textContent || input.name} is required`;
      } else if (input.type === 'email' && !validateEmail(trimmedValue)) {
        errors[input.id] = validateEmail(trimmedValue);
      }
    }
  });
  
  return errors;
}

/**
 * Clear all field errors in a form
 * @param {HTMLFormElement} form - Form element
 */
function clearAllFieldErrors(form) {
  const errorElements = form.querySelectorAll('.field-error');
  errorElements.forEach(el => {
    el.textContent = '';
    el.classList.remove('show');
  });
  
  const errorInputs = form.querySelectorAll('.error');
  errorInputs.forEach(input => {
    input.classList.remove('error');
  });
}

export {
  validateEmail,
  validatePassword,
  validatePhone,
  validateName,
  validateAddress,
  validatePasswordMatch,
  validateTextField,
  validateRegistrationNumber,
  validateCheckboxGroup,
  validateCheckbox,
  validateURL,
  validateOperatingHours,
  sanitizeInput,
  formatPhoneNumber,
  checkPasswordStrength,
  validateEmailAsync,
  getFormValidationErrors,
  clearAllFieldErrors
};
