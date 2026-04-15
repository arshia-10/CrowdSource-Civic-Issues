import validator from 'validator';

// Validate Email
export const validateEmail = (email) => {
  return validator.isEmail(email);
};

// Validate Mobile Number (Indian 10-digit format)
export const validateMobile = (mobile) => {
  return /^[6-9]\d{9}$/.test(mobile);
};

// Validate Password Strength
export const validatePassword = (password) => {
  const criteria = {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*]/.test(password),
  };

  return {
    isValid:
      criteria.minLength &&
      criteria.hasUpperCase &&
      criteria.hasLowerCase &&
      criteria.hasNumber,
    criteria,
  };
};

// Validate Aadhaar (12 digits)
export const validateAadhaar = (aadhaar) => {
  return /^\d{12}$/.test(aadhaar);
};

// Validate PinCode (6 digits)
export const validatePinCode = (pinCode) => {
  return /^\d{6}$/.test(pinCode);
};

// Sanitize Input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return validator.trim(validator.escape(input));
};

// Validate URL
export const validateURL = (url) => {
  return validator.isURL(url);
};

// Get Password Strength Score
export const getPasswordStrength = (password) => {
  const validation = validatePassword(password);
  let score = 0;
  const feedback = [];

  if (validation.criteria.minLength) {
    score += 1;
  } else {
    feedback.push('At least 8 characters');
  }

  if (validation.criteria.hasUpperCase) {
    score += 1;
  } else {
    feedback.push('At least one uppercase letter');
  }

  if (validation.criteria.hasLowerCase) {
    score += 1;
  } else {
    feedback.push('At least one lowercase letter');
  }

  if (validation.criteria.hasNumber) {
    score += 1;
  } else {
    feedback.push('At least one number');
  }

  if (validation.criteria.hasSpecialChar) {
    score += 1;
  } else {
    feedback.push('At least one special character (!@#$%^&*)');
  }

  return { score, feedback };
};
