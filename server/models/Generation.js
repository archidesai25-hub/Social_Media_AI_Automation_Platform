const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    prompt: {
      type: String,
      required: true,
      trim: true
    },
    topic: {
      type: String,
      trim: true
    },
    tone: {
      type: String,
      default: 'Professional'
    },
    platform: {
      type: String,
      default: 'Instagram'
    },
    title: {
      type: String,
      default: ''
    },
    caption: {
      type: String,
      required: true
    },
    content: {
      type: String
    },
    hashtags: {
      type: [String],
      default: []
    },
    cta: {
      type: String,
      default: ''
    },
    mediaUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Generation', generationSchema);
