import { User, UserDailyProgress } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getTodayIST, getStartOfDayIST } from '../utils/dateHelper.js';
import { STATUS_CODES } from '../constants.js';

/**
 * @desc    Get all users with today's progress (Social Pressure Panel)
 * @route   GET /api/users/all
 * @access  Private
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const today = getTodayIST();

  // Get all users
  const users = await User.find().select('-password');

  // Get today's progress for all users
  const userProgressData = await Promise.all(
    users.map(async (user) => {
      const progress = await UserDailyProgress.findOne({
        userId: user._id,
        date: today,
      });

      const tasksCompleted = progress
        ? [
            progress.leetcode1Complete,
            progress.leetcode2Complete,
            progress.youtubeComplete,
          ].filter(Boolean).length
        : 0;

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        currentStreak: user.currentStreak,
        todayProgress: {
          tasksCompleted,
          totalTasks: 3,
          isComplete: tasksCompleted === 3,
        },
      };
    })
  );

  res
    .status(STATUS_CODES.OK)
    .json(
      new ApiResponse(
        STATUS_CODES.OK,
        { users: userProgressData },
        'All users retrieved successfully'
      )
    );
});

/**
 * @desc    Get user profile with full history
 * @route   GET /api/users/:userId/profile
 * @access  Private
 */
export const getUserProfile = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  // Get user
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new ApiError(STATUS_CODES.NOT_FOUND, 'User not found');
  }

  // Get user's complete progress history from registration date
  const progressHistory = await UserDailyProgress.getUserHistory(
    userId,
    user.createdAt
  );

  // Get today's progress
  const today = getTodayIST();
  const todayProgress = await UserDailyProgress.findOne({
    userId,
    date: today,
  });

  // Calculate stats
  const totalDaysSinceRegistration = Math.floor(
    (today - getStartOfDayIST(user.createdAt)) / (1000 * 60 * 60 * 24)
  );

  const perfectDays = progressHistory.filter((p) => p.dayFullyComplete).length;
  const completionRate =
    totalDaysSinceRegistration > 0
      ? ((perfectDays / totalDaysSinceRegistration) * 100).toFixed(1)
      : 0;

  // Format history for consistency calendar
  const calendarData = progressHistory.map((progress) => ({
    date: progress.date,
    leetcode1Complete: progress.leetcode1Complete,
    leetcode2Complete: progress.leetcode2Complete,
    youtubeComplete: progress.youtubeComplete,
    dayFullyComplete: progress.dayFullyComplete,
  }));

  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          registrationDate: user.createdAt,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
        },
        todayProgress: todayProgress
          ? {
              leetcode1Complete: todayProgress.leetcode1Complete,
              leetcode2Complete: todayProgress.leetcode2Complete,
              youtubeComplete: todayProgress.youtubeComplete,
              dayFullyComplete: todayProgress.dayFullyComplete,
            }
          : null,
        stats: {
          totalDaysSinceRegistration,
          perfectDays,
          completionRate: parseFloat(completionRate),
        },
        calendarData,
      },
      'User profile retrieved successfully'
    )
  );
});
