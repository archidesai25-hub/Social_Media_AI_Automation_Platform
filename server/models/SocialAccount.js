const mongoose = require('mongoose');

const socialAccountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    platform: {
      type: String,
      enum: ['Instagram', 'Facebook', 'LinkedIn', 'X', 'YouTube'],
      required: true
    },
    accountName: {
      type: String,
      required: true
    },
    accountId: {
      type: String,
      required: true
    },
    accessToken: {
      type: String,
      select: false
    },
    refreshToken: {
      type: String,
      select: false
    },
    connected: {
      type: Boolean,
      default: true
    },
    expiresAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Compound index to ensure one account per platform per user
socialAccountSchema.index({ user: 1, platform: 1 }, { unique: true });

module.exports = mongoose.model('SocialAccount', socialAccountSchema);
