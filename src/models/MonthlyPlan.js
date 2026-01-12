const mongoose = require('mongoose');

const monthlyPlanSchema = new mongoose.Schema(
  {
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2020, 'Year must be 2020 or later'],
      max: [2100, 'Year must be before 2100'],
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12'],
    },
    leetcodeLinks: {
      type: [String],
      required: [true, 'LeetCode links are required'],
      validate: {
        validator: function (links) {
          return links.length === 62;
        },
        message: 'Must provide exactly 62 LeetCode links',
      },
    },
    youtubeLinks: {
      type: [String],
      required: [true, 'YouTube links are required'],
      validate: {
        validator: function (links) {
          return links.length === 31;
        },
        message: 'Must provide exactly 31 YouTube links',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index to ensure one plan per month
monthlyPlanSchema.index({ year: 1, month: 1 }, { unique: true });

// Validate LeetCode URLs
monthlyPlanSchema.path('leetcodeLinks').validate(function (links) {
  const leetcodePattern = /^https:\/\/(www\.)?leetcode\.com\/problems\/.+/;
  return links.every((link) => leetcodePattern.test(link));
}, 'All LeetCode links must be valid LeetCode problem URLs');

// Validate YouTube URLs
monthlyPlanSchema.path('youtubeLinks').validate(function (links) {
  const youtubePattern =
    /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/).+/;
  return links.every((link) => youtubePattern.test(link));
}, 'All YouTube links must be valid YouTube video URLs');

// Static method to get tasks for a specific day
monthlyPlanSchema.statics.getTasksForDay = async function (year, month, day) {
  const plan = await this.findOne({ year, month });
  if (!plan) return null;

  const leetcodeIndex1 = (day - 1) * 2;
  const leetcodeIndex2 = (day - 1) * 2 + 1;
  const youtubeIndex = day - 1;

  return {
    leetcodeTask1: plan.leetcodeLinks[leetcodeIndex1],
    leetcodeTask2: plan.leetcodeLinks[leetcodeIndex2],
    youtubeTask: plan.youtubeLinks[youtubeIndex],
  };
};

module.exports = mongoose.model('MonthlyPlan', monthlyPlanSchema);
