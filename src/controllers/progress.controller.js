import {
  DailyAssignment,
  UserDailyProgress,
  MonthlyPlan,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  getTodayIST,
  getDatePartsIST,
  isToday,
  formatTimestampIST,
} from '../utils/dateHelper.js';
import { updateUserStreaks } from '../utils/streakCalculator.js';
import { STATUS_CODES } from '../constants.js';

/**
 * @desc    Get today's tasks and user's progress
 * @route   GET /api/progress/today
 * @access  Private
 */
export const getTodayProgress = asyncHandler(async (req, res) => {
  const today = getTodayIST();
  const { year, month, day } = getDatePartsIST(today);

  // Get or create today's assignment
  let assignment = await DailyAssignment.findOne({ date: today });

  if (!assignment) {
    // Generate assignment from monthly plan
    const tasks = await MonthlyPlan.getTasksForDay(year, month, day);

    if (!tasks) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `No curriculum found for ${month}/${year}. Please contact admin to set up the monthly plan.`
      );
    }

    assignment = await DailyAssignment.create({
      date: today,
      leetcodeTask1: tasks.leetcodeTask1,
      leetcodeTask2: tasks.leetcodeTask2,
      youtubeTask: tasks.youtubeTask,
      frozen: false,
    });
  }

  // Freeze assignment when user loads it
  if (!assignment.frozen) {
    await assignment.freeze();
  }

  // Get or create user's progress for today
  const progress = await UserDailyProgress.getOrCreate(req.user._id, today);

  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        date: today,
        assignment: {
          leetcodeTask1: assignment.leetcodeTask1,
          leetcodeTask2: assignment.leetcodeTask2,
          youtubeTask: assignment.youtubeTask,
        },
        progress: {
          leetcode1Complete: progress.leetcode1Complete,
          leetcode1Timestamp: progress.leetcode1Timestamp
            ? formatTimestampIST(progress.leetcode1Timestamp)
            : null,
          leetcode2Complete: progress.leetcode2Complete,
          leetcode2Timestamp: progress.leetcode2Timestamp
            ? formatTimestampIST(progress.leetcode2Timestamp)
            : null,
          youtubeComplete: progress.youtubeComplete,
          youtubeTimestamp: progress.youtubeTimestamp
            ? formatTimestampIST(progress.youtubeTimestamp)
            : null,
          dayFullyComplete: progress.dayFullyComplete,
        },
      },
      "Today's tasks retrieved successfully"
    )
  );
});

/**
 * @desc    Mark a task as complete
 * @route   PATCH /api/progress/complete-task
 * @access  Private
 */
export const completeTask = asyncHandler(async (req, res) => {
  const { taskType } = req.body;
  const today = getTodayIST();

  // Get user's progress for today
  const progress = await UserDailyProgress.getOrCreate(req.user._id, today);

  // Check if task is already completed
  const isAlreadyComplete =
    (taskType === 'leetcode1' && progress.leetcode1Complete) ||
    (taskType === 'leetcode2' && progress.leetcode2Complete) ||
    (taskType === 'youtube' && progress.youtubeComplete);

  if (isAlreadyComplete) {
    throw new ApiError(
      STATUS_CODES.BAD_REQUEST,
      'This task is already completed'
    );
  }

  // Mark task as complete
  await progress.completeTask(taskType);

  // Update user streaks if day is now fully complete
  if (progress.dayFullyComplete) {
    await updateUserStreaks(req.user._id, req.user.createdAt);
  }

  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        taskType,
        timestamp: formatTimestampIST(new Date()),
        progress: {
          leetcode1Complete: progress.leetcode1Complete,
          leetcode2Complete: progress.leetcode2Complete,
          youtubeComplete: progress.youtubeComplete,
          dayFullyComplete: progress.dayFullyComplete,
        },
      },
      `${taskType} marked as complete!`
    )
  );
});
