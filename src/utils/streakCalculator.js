import { UserDailyProgress, User } from '../models/index.js';
import { getStartOfDayIST, getTodayIST } from './dateHelper.js';

/**
 * Calculate Current Streak for a User
 * Counts consecutive days of full completion from registration date
 */
export const calculateCurrentStreak = async (userId, userRegistrationDate) => {
  const today = getTodayIST();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const startDate = getStartOfDayIST(userRegistrationDate);

  // Get all progress records from registration to yesterday (today doesn't count yet)
  const progressRecords = await UserDailyProgress.find({
    userId,
    date: { $gte: startDate, $lte: yesterday },
  }).sort({ date: -1 }); // Sort descending (most recent first)

  let currentStreak = 0;
  let checkDate = new Date(yesterday);

  // Walk backwards from yesterday, counting consecutive complete days
  while (checkDate >= startDate) {
    const record = progressRecords.find(
      (r) => getStartOfDayIST(r.date).getTime() === checkDate.getTime()
    );

    if (record && record.dayFullyComplete) {
      currentStreak++;
    } else {
      // Streak broken
      break;
    }

    // Move to previous day
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return currentStreak;
};

/**
 * Calculate Longest Streak for a User
 */
export const calculateLongestStreak = async (userId, userRegistrationDate) => {
  const today = getTodayIST();
  const startDate = getStartOfDayIST(userRegistrationDate);

  // Get all progress records from registration to today
  const progressRecords = await UserDailyProgress.find({
    userId,
    date: { $gte: startDate, $lte: today },
  }).sort({ date: 1 }); // Sort ascending

  let longestStreak = 0;
  let currentStreak = 0;
  let checkDate = new Date(startDate);

  // Walk through each day from registration to today
  while (checkDate <= today) {
    const record = progressRecords.find(
      (r) => getStartOfDayIST(r.date).getTime() === checkDate.getTime()
    );

    if (record && record.dayFullyComplete) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 0; // Reset on any miss
    }

    checkDate.setDate(checkDate.getDate() + 1);
  }

  return longestStreak;
};

/**
 * Update User Streaks in Database
 */
export const updateUserStreaks = async (userId, userRegistrationDate) => {
  const currentStreak = await calculateCurrentStreak(
    userId,
    userRegistrationDate
  );
  const longestStreak = await calculateLongestStreak(
    userId,
    userRegistrationDate
  );

  await User.findByIdAndUpdate(userId, {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
  });

  return { currentStreak, longestStreak };
};
