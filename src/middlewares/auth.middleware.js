import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { STATUS_CODES, ROLES } from '../constants.js';

/**
 * Verify JWT Token and Attach User to Request
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  try {
    // Get token from cookie or Authorization header
    const token =
      req.cookies?.token || req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      throw new ApiError(
        STATUS_CODES.UNAUTHORIZED,
        'Access denied. No token provided.'
      );
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database (exclude password)
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      throw new ApiError(
        STATUS_CODES.UNAUTHORIZED,
        'Invalid token. User not found.'
      );
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(STATUS_CODES.UNAUTHORIZED, 'Invalid token.');
    }
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(
        STATUS_CODES.UNAUTHORIZED,
        'Token expired. Please login again.'
      );
    }
    throw error;
  }
});

/**
 * Check if User is Admin
 */
export const isAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new ApiError(STATUS_CODES.UNAUTHORIZED, 'Authentication required.');
  }

  if (req.user.role !== ROLES.ADMIN) {
    throw new ApiError(
      STATUS_CODES.FORBIDDEN,
      'Access denied. Admin privileges required.'
    );
  }

  next();
});

/**
 * Optional Authentication (doesn't fail if no token)
 * Useful for routes that behave differently for authenticated users
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.token || req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Silently fail - authentication is optional
    req.user = null;
  }

  next();
});
