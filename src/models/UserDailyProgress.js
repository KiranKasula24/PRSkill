const mongoose = require('mongoose');

const userDailyProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    leetcode1Complete: {
      type: Boolean,
      default: false,
    },
    leetcode1Timestamp: {
      type: Date,
      default: null,
    },
    leetcode2Complete: {
      type: Boolean,
      default: false,
    },
    leetcode2Timestamp: {
      type: Date,
      default: null,
    },
    youtubeComplete: {
      type: Boolean,
      default: false,
    },
    youtubeTimestamp: {
      type: Date,
      default: null,
    },
    dayFullyComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index to ensure one progress record per user per day
userDailyProgressSchema.index({ userId: 1, date: 1 }, { unique: true });

// Index for faster user-based queries
userDailyProgressSchema.index({ userId: 1, createdAt: -1 });

// Pre-save hook to calculate dayFullyComplete
userDailyProgressSchema.pre('save', function (next) {
  this.dayFullyComplete =
    this.leetcode1Complete && this.leetcode2Complete && this.youtubeComplete;
  next();
});

// Static method to get or create progress for user and date
userDailyProgressSchema.statics.getOrCreate = async function (userId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  let progress = await this.findOne({ userId, date: startOfDay });

  if (!progress) {
    progress = await this.create({
      userId,
      date: startOfDay,
    });
  }

  return progress;
};

// Method to complete a task
userDailyProgressSchema.methods.completeTask = async function (taskType) {
  const now = new Date();

  switch (taskType) {
    case 'leetcode1':
      this.leetcode1Complete = true;
      this.leetcode1Timestamp = now;
      break;
    case 'leetcode2':
      this.leetcode2Complete = true;
      this.leetcode2Timestamp = now;
      break;
    case 'youtube':
      this.youtubeComplete = true;
      this.youtubeTimestamp = now;
      break;
    default:
      throw new Error('Invalid task type');
  }

  await this.save(); // This will trigger pre-save hook to update dayFullyComplete
  return this;
};

// Static method to get user's progress history
userDailyProgressSchema.statics.getUserHistory = async function (
  userId,
  fromDate
) {
  return await this.find({
    userId,
    date: { $gte: fromDate },
  }).sort({ date: 1 });
};

module.exports = mongoose.model('UserDailyProgress', userDailyProgressSchema);
