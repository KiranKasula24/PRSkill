const mongoose = require('mongoose');

const dailyAssignmentSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Date is required'],
      unique: true,
    },
    leetcodeTask1: {
      type: String,
      required: [true, 'LeetCode Task 1 is required'],
      match: [
        /^https:\/\/(www\.)?leetcode\.com\/problems\/.+/,
        'Invalid LeetCode URL',
      ],
    },
    leetcodeTask2: {
      type: String,
      required: [true, 'LeetCode Task 2 is required'],
      match: [
        /^https:\/\/(www\.)?leetcode\.com\/problems\/.+/,
        'Invalid LeetCode URL',
      ],
    },
    youtubeTask: {
      type: String,
      required: [true, 'YouTube Task is required'],
      match: [
        /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/).+/,
        'Invalid YouTube URL',
      ],
    },
    frozen: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster date lookups
dailyAssignmentSchema.index({ date: 1 });

// Static method to get or create assignment for a date
dailyAssignmentSchema.statics.getOrCreateForDate = async function (
  date,
  tasks
) {
  // Normalize date to start of day
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  let assignment = await this.findOne({ date: startOfDay });

  if (!assignment && tasks) {
    assignment = await this.create({
      date: startOfDay,
      leetcodeTask1: tasks.leetcodeTask1,
      leetcodeTask2: tasks.leetcodeTask2,
      youtubeTask: tasks.youtubeTask,
      frozen: false,
    });
  }

  return assignment;
};

// Method to freeze assignment
dailyAssignmentSchema.methods.freeze = async function () {
  if (!this.frozen) {
    this.frozen = true;
    await this.save();
  }
  return this;
};

module.exports = mongoose.model('DailyAssignment', dailyAssignmentSchema);
