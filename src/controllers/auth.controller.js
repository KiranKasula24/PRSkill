import { User, Group } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  generateToken,
  setTokenCookie,
  clearTokenCookie,
} from '../utils/jwt.js';
import { STATUS_CODES, ROLES } from '../constants.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(
      STATUS_CODES.CONFLICT,
      'User with this email already exists'
    );
  }

  // Check if this is the first user (will be admin)
  const userCount = await User.countDocuments();
  const isFirstUser = userCount === 0;

  // Create user
  const user = await User.create({
    email,
    password, // Will be hashed by pre-save hook
    name,
    role: isFirstUser ? ROLES.ADMIN : ROLES.USER,
  });

  // Add user to the single group
  const group = await Group.getSingleGroup();
  await group.addMember(user._id);

  // Generate JWT token
  const token = generateToken(user._id);
  setTokenCookie(res, token);

  // Return user data (exclude password)
  res.status(STATUS_CODES.CREATED).json(
    new ApiResponse(
      STATUS_CODES.CREATED,
      {
        user: user.toPublicProfile(),
        token,
        isAdmin: user.role === ROLES.ADMIN,
      },
      isFirstUser
        ? 'Account created successfully! You are the admin.'
        : 'Account created successfully!'
    )
  );
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and include password field
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new ApiError(STATUS_CODES.UNAUTHORIZED, 'Invalid email or password');
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(STATUS_CODES.UNAUTHORIZED, 'Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken(user._id);
  setTokenCookie(res, token);

  // Return user data
  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        user: user.toPublicProfile(),
        token,
        isAdmin: user.role === ROLES.ADMIN,
      },
      'Login successful!'
    )
  );
});

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);

  res
    .status(STATUS_CODES.OK)
    .json(new ApiResponse(STATUS_CODES.OK, null, 'Logout successful!'));
});

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  // User is already attached to req by authenticate middleware
  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        user: req.user.toPublicProfile(),
        isAdmin: req.user.role === ROLES.ADMIN,
      },
      'User retrieved successfully'
    )
  );
});
