import { MonthlyPlan, DailyAssignment } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getStartOfDayIST, getTodayIST } from '../utils/dateHelper.js';
import { STATUS_CODES } from '../constants.js';

/**
 * @desc    Create or update monthly curriculum
 * @route   POST /api/admin/curriculum
 * @access  Private (Admin only)
 */
export const createOrUpdateCurriculum = asyncHandler(async (req, res) => {
  const { year, month, leetcodeLinks, youtubeLinks } = req.body;

  // Check if curriculum already exists for this month
  let curriculum = await MonthlyPlan.findOne({ year, month });

  if (curriculum) {
    // Update existing curriculum
    curriculum.leetcodeLinks = leetcodeLinks;
    curriculum.youtubeLinks = youtubeLinks;
    curriculum.createdBy = req.user._id;
    await curriculum.save();

    res
      .status(STATUS_CODES.OK)
      .json(
        new ApiResponse(
          STATUS_CODES.OK,
          { curriculum },
          `Curriculum for ${month}/${year} updated successfully`
        )
      );
  } else {
    // Create new curriculum
    curriculum = await MonthlyPlan.create({
      year,
      month,
      leetcodeLinks,
      youtubeLinks,
      createdBy: req.user._id,
    });

    res
      .status(STATUS_CODES.CREATED)
      .json(
        new ApiResponse(
          STATUS_CODES.CREATED,
          { curriculum },
          `Curriculum for ${month}/${year} created successfully`
        )
      );
  }
});

/**
 * @desc    Get curriculum for a specific month
 * @route   GET /api/admin/curriculum/:year/:month
 * @access  Private (Admin only)
 */
export const getCurriculum = asyncHandler(async (req, res) => {
  const { year, month } = req.params;

  const curriculum = await MonthlyPlan.findOne({
    year: parseInt(year),
    month: parseInt(month),
  });

  if (!curriculum) {
    throw new ApiError(
      STATUS_CODES.NOT_FOUND,
      `No curriculum found for ${month}/${year}`
    );
  }

  res
    .status(STATUS_CODES.OK)
    .json(
      new ApiResponse(
        STATUS_CODES.OK,
        { curriculum },
        'Curriculum retrieved successfully'
      )
    );
});

/**
 * @desc    Get freeze status of current month's assignments
 * @route   GET /api/admin/assignments/status
 * @access  Private (Admin only)
 */
export const getAssignmentStatus = asyncHandler(async (req, res) => {
  const today = getTodayIST();
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  // Get first and last day of current month
  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth, 0);

  // Get all assignments for current month
  const assignments = await DailyAssignment.find({
    date: {
      $gte: getStartOfDayIST(firstDayOfMonth),
      $lte: getStartOfDayIST(lastDayOfMonth),
    },
  }).sort({ date: 1 });

  const assignmentStatus = assignments.map((assignment) => ({
    date: assignment.date,
    day: assignment.date.getDate(),
    frozen: assignment.frozen,
    canEdit: !assignment.frozen,
  }));

  res.status(STATUS_CODES.OK).json(
    new ApiResponse(
      STATUS_CODES.OK,
      {
        month: currentMonth,
        year: currentYear,
        assignments: assignmentStatus,
        totalAssignments: assignments.length,
        frozenCount: assignments.filter((a) => a.frozen).length,
      },
      'Assignment status retrieved successfully'
    )
  );
});

/**
 * @desc    Get all curricula (for admin overview)
 * @route   GET /api/admin/curriculum/all
 * @access  Private (Admin only)
 */
export const getAllCurricula = asyncHandler(async (req, res) => {
  const curricula = await MonthlyPlan.find()
    .sort({ year: -1, month: -1 })
    .select('-leetcodeLinks -youtubeLinks');

  res
    .status(STATUS_CODES.OK)
    .json(
      new ApiResponse(
        STATUS_CODES.OK,
        { curricula },
        'All curricula retrieved successfully'
      )
    );
});
