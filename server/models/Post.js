const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    platform: {
      type: String,
      enum: ['Instagram', 'Facebook', 'LinkedIn', 'X'],
      default: 'Instagram',
      required: true
    },
    title: {
      type: String,
      trim: true,
      default: ''
    },
    caption: {
      type: String,
      required: [true, 'Post caption is required'],
      trim: true
    },
    hashtags: {
      type: [String],
      default: []
    },
    cta: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    contentType: {
      type: String,
      enum: ['Educational', 'Promotional', 'Inspirational', 'Product Promotion', 'Tips', 'Announcement', 'Storytelling'],
      default: 'Educational'
    },
    status: {
      type: String,
      enum: ['Draft', 'Scheduled', 'Published', 'Failed'],
      default: 'Draft'
    },
    scheduledAt: {
      type: Date
    },
    publishedAt: {
      type: Date
    },
    publishLog: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Post', postSchema);
