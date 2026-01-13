import { body, param, validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';
import { STATUS_CODES } from '../constants.js';

/**
 * Validate Request - Checks for validation errors
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    throw new ApiError(
      STATUS_CODES.BAD_REQUEST,
      'Validation failed',
      errorMessages
    );
  }

  next();
};

/**
 * Registration Validation Rules
 */
export const registerValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),

  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),

  validate,
];

/**
 * Login Validation Rules
 */
export const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password').notEmpty().withMessage('Password is required'),

  validate,
];

/**
 * Curriculum Validation Rules
 */
export const curriculumValidation = [
  body('year')
    .isInt({ min: 2020, max: 2100 })
    .withMessage('Year must be between 2020 and 2100'),

  body('month')
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be between 1 and 12'),

  body('leetcodeLinks')
    .isArray({ min: 62, max: 62 })
    .withMessage('Must provide exactly 62 LeetCode links'),

  body('leetcodeLinks.*')
    .isURL()
    .withMessage('Each LeetCode link must be a valid URL')
    .matches(/^https:\/\/(www\.)?leetcode\.com\/problems\/.+/)
    .withMessage('Invalid LeetCode problem URL format'),

  body('youtubeLinks')
    .isArray({ min: 31, max: 31 })
    .withMessage('Must provide exactly 31 YouTube links'),

  body('youtubeLinks.*')
    .isURL()
    .withMessage('Each YouTube link must be a valid URL')
    .matches(/^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/).+/)
    .withMessage('Invalid YouTube video URL format'),

  validate,
];

/**
 * Task Completion Validation
 */
export const taskCompletionValidation = [
  body('taskType')
    .isIn(['leetcode1', 'leetcode2', 'youtube'])
    .withMessage('Invalid task type. Must be leetcode1, leetcode2, or youtube'),

  validate,
];

/**
 * User ID Param Validation
 */
export const userIdValidation = [
  param('userId').isMongoId().withMessage('Invalid user ID format'),

  validate,
];
