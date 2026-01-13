import moment from 'moment-timezone';
import { TIMEZONE } from '../constants.js';

/**
 * Get current date in IST (start of day)
 */
export const getTodayIST = () => {
  return moment.tz(TIMEZONE).startOf('day').toDate();
};

/**
 * Get start of day for a given date in IST
 */
export const getStartOfDayIST = (date) => {
  return moment.tz(date, TIMEZONE).startOf('day').toDate();
};

/**
 * Check if a date is today (IST)
 */
export const isToday = (date) => {
  const today = getTodayIST();
  const checkDate = getStartOfDayIST(date);
  return today.getTime() === checkDate.getTime();
};

/**
 * Get year, month, day from IST date
 */
export const getDatePartsIST = (date = new Date()) => {
  const istMoment = moment.tz(date, TIMEZONE);
  return {
    year: istMoment.year(),
    month: istMoment.month() + 1, // moment months are 0-indexed
    day: istMoment.date(),
  };
};

/**
 * Format timestamp to IST readable string
 */
export const formatTimestampIST = (date) => {
  return moment.tz(date, TIMEZONE).format('h:mm A [IST]');
};

/**
 * Format date to readable string
 */
export const formatDateIST = (date) => {
  return moment.tz(date, TIMEZONE).format('dddd, MMMM D, YYYY');
};
