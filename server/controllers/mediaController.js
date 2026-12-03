const Media = require('../models/Media');
const path = require('path');
const fs = require('fs');

// @desc    Get all uploaded media for user
// @route   GET /api/media
// @access  Private
const getMedia = async (req, res, next) => {
  try {
    const mediaItems = await Media.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: mediaItems.length,
      data: mediaItems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload new image media file
// @route   POST /api/media
// @access  Private
const uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload' });
    }

    const hostUrl = `${req.protocol}://${req.get('host')}`;
    const fileUrl = `${hostUrl}/uploads/${req.file.filename}`;

    const media = await Media.create({
      user: req.user._id,
      url: fileUrl,
      publicId: req.file.filename,
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size
    });

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: media
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete media file
// @route   DELETE /api/media/:id
// @access  Private
const deleteMedia = async (req, res, next) => {
  try {
    const media = await Media.findOne({ _id: req.params.id, user: req.user._id });

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media file not found' });
    }

    // Try deleting local file from disk
    if (media.publicId) {
      const localFilePath = path.join(__dirname, '../uploads', media.publicId);
      if (fs.existsSync(localFilePath)) {
        try {
          fs.unlinkSync(localFilePath);
        } catch (err) {
          console.warn('Could not remove file from disk:', err.message);
        }
      }
    }

    await Media.deleteOne({ _id: media._id });

    res.json({
      success: true,
      message: 'Media deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMedia,
  uploadMedia,
  deleteMedia
};
