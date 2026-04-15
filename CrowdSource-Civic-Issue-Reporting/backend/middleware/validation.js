import { body, param, query, validationResult } from 'express-validator';

// Validation Error Handler
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

// User Registration Validation
export const validateRegister = [
  body('fullName')
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 3 })
    .withMessage('Full name must be at least 3 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('mobile')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit mobile number'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),
  body('city').notEmpty().withMessage('City is required'),
  body('state').notEmpty().withMessage('State is required'),
  body('pinCode')
    .matches(/^\d{6}$/)
    .withMessage('PinCode must be 6 digits'),
];

// User Login Validation
export const validateLogin = [
  body('identifier')
    .notEmpty()
    .withMessage('Email or mobile is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Complaint Creation Validation
export const validateComplaint = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5-200 characters'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 20, max: 5000 })
    .withMessage('Description must be between 20-5000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn([
      'Water & Sewerage',
      'Electricity',
      'Transportation',
      'Social Welfare',
      'Garbage Collection',
      'Fire Services',
      'Street Light Repair',
      'Road Maintenance',
      'Environment Sustainability',
    ])
    .withMessage('Invalid category'),
  body('priority')
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('location.address')
    .notEmpty()
    .withMessage('Location address is required'),
  body('location.city')
    .notEmpty()
    .withMessage('City is required'),
];

// Comment Validation
export const validateComment = [
  body('text')
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Comment must be between 1-2000 characters'),
];

// Community Group Validation
export const validateCommunityGroup = [
  body('name')
    .notEmpty()
    .withMessage('Group name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Group name must be between 3-100 characters'),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10-1000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['Environment', 'Safety', 'Cleanliness', 'Transportation', 'Health', 'Education'])
    .withMessage('Invalid category'),
];

// Community Post Validation
export const validateCommunityPost = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 300 })
    .withMessage('Title must be between 5-300 characters'),
  body('content')
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10-5000 characters'),
];

// MongoDB ID Validation
export const validateMongoId = [
  param('id')
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage('Invalid ID format'),
];

// Pagination Query Validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1-100'),
];
