const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'PRSkill Group',
      trim: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for faster member lookups
groupSchema.index({ members: 1 });

// Static method to get or create the single group
groupSchema.statics.getSingleGroup = async function () {
  let group = await this.findOne();
  if (!group) {
    group = await this.create({ name: 'PRSkill Group', members: [] });
  }
  return group;
};

// Method to add member if not already present
groupSchema.methods.addMember = async function (userId) {
  if (!this.members.includes(userId)) {
    this.members.push(userId);
    await this.save();
  }
  return this;
};

module.exports = mongoose.model('Group', groupSchema);
