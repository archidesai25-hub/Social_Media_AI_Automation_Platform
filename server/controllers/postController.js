const Post = require('../models/Post');

// @desc    Get all posts for logged in user with filtering & search
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res, next) => {
  try {
    const { platform, status, contentType, search } = req.query;

    let query = { user: req.user._id };

    if (platform && platform !== 'All') {
      query.platform = platform;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (contentType && contentType !== 'All') {
      query.contentType = contentType;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ caption: searchRegex }, { title: searchRegex }, { cta: searchRegex }];
    }

    const posts = await Post.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Private
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// Helper to normalize platform name to match Post schema enum ['Instagram', 'Facebook', 'LinkedIn', 'X']
const normalizePlatform = (rawPlatform) => {
  if (!rawPlatform) return 'Instagram';
  const lower = String(rawPlatform).trim().toLowerCase();
  if (lower === 'x' || lower === 'twitter') return 'X';
  if (lower === 'linkedin') return 'LinkedIn';
  if (lower === 'facebook') return 'Facebook';
  if (lower === 'instagram') return 'Instagram';
  return rawPlatform;
};

// Helper to normalize status to match Post schema enum ['Draft', 'Scheduled', 'Published', 'Failed']
const normalizeStatus = (rawStatus) => {
  if (!rawStatus) return 'Draft';
  const lower = String(rawStatus).trim().toLowerCase();
  if (lower === 'scheduled') return 'Scheduled';
  if (lower === 'draft') return 'Draft';
  if (lower === 'published') return 'Published';
  if (lower === 'failed') return 'Failed';
  return rawStatus;
};

// Helper to normalize contentType
const normalizeContentType = (rawType) => {
  const validContentTypes = ['Educational', 'Promotional', 'Inspirational', 'Product Promotion', 'Tips', 'Announcement', 'Storytelling'];
  if (!rawType) return 'Educational';
  const matched = validContentTypes.find(c => c.toLowerCase() === String(rawType).trim().toLowerCase());
  return matched || 'Educational';
};

// @desc    Create new post (Draft or Scheduled)
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { platform, title, caption, hashtags, cta, image, contentType, status, scheduledAt, content, mediaUrl, platforms, scheduledFor } = req.body;

    const finalCaption = caption !== undefined && caption !== null ? String(caption) : (content !== undefined && content !== null ? String(content) : '');
    const finalImage = image !== undefined && image !== null ? String(image) : (mediaUrl !== undefined && mediaUrl !== null ? String(mediaUrl) : '');
    const finalScheduledAt = scheduledAt || scheduledFor;
    const rawPlatform = platform || (Array.isArray(platforms) && platforms.length > 0 ? platforms[0] : 'Instagram');

    if (!finalCaption.trim()) {
      return res.status(400).json({ success: false, message: 'Caption is required' });
    }

    const postPlatform = normalizePlatform(rawPlatform);
    const postStatus = normalizeStatus(status);
    const postContentType = normalizeContentType(contentType);

    let scheduleDate = null;

    if (postStatus === 'Scheduled') {
      if (!finalScheduledAt) {
        return res.status(400).json({ success: false, message: 'Scheduled date and time are required when scheduling' });
      }
      scheduleDate = new Date(finalScheduledAt);
      if (isNaN(scheduleDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid scheduled date or time provided' });
      }
    }

    const post = await Post.create({
      user: req.user._id,
      platform: postPlatform,
      title: title || '',
      caption: finalCaption.trim(),
      hashtags: Array.isArray(hashtags) ? hashtags : hashtags ? String(hashtags).split(',').map(h => h.trim()).filter(Boolean) : [],
      cta: cta || '',
      image: finalImage,
      contentType: postContentType,
      status: postStatus,
      scheduledAt: scheduleDate
    });

    res.status(201).json({
      success: true,
      message: postStatus === 'Scheduled' ? 'Post scheduled successfully' : 'Draft saved successfully',
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { platform, title, caption, hashtags, cta, image, contentType, status, scheduledAt, content, mediaUrl, scheduledFor } = req.body;

    const finalCaption = caption !== undefined ? caption : content;
    const finalImage = image !== undefined ? image : mediaUrl;
    const finalScheduledAt = scheduledAt !== undefined ? scheduledAt : scheduledFor;

    if (platform) post.platform = normalizePlatform(platform);
    if (title !== undefined) post.title = title;
    if (finalCaption !== undefined && String(finalCaption).trim() !== '') post.caption = String(finalCaption).trim();
    if (hashtags !== undefined) {
      post.hashtags = Array.isArray(hashtags) ? hashtags : hashtags ? String(hashtags).split(',').map(h => h.trim()).filter(Boolean) : [];
    }
    if (cta !== undefined) post.cta = cta;
    if (finalImage !== undefined) post.image = finalImage;
    if (contentType) post.contentType = normalizeContentType(contentType);

    if (status) {
      const postStatus = normalizeStatus(status);
      post.status = postStatus;

      if (postStatus === 'Scheduled') {
        if (finalScheduledAt) {
          const d = new Date(finalScheduledAt);
          if (!isNaN(d.getTime())) {
            post.scheduledAt = d;
          }
        }
      } else if (postStatus === 'Draft') {
        post.scheduledAt = null;
      }
    } else if (finalScheduledAt) {
      const d = new Date(finalScheduledAt);
      if (!isNaN(d.getTime())) {
        post.scheduledAt = d;
      }
    }

    const updatedPost = await post.save();

    res.json({
      success: true,
      message: 'Post updated successfully',
      data: updatedPost
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish post immediately
// @route   POST /api/posts/:id/publish
// @access  Private
const publishPostNow = async (req, res, next) => {
  try {
    const { publishToSocialPlatform } = require('../services/socialPublishService');
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const result = await publishToSocialPlatform(post);

    if (result.success) {
      post.status = 'Published';
      post.publishedAt = new Date();
      post.publishLog = result.message;
    } else {
      post.status = 'Failed';
      post.publishLog = result.message;
    }

    await post.save();

    res.json({
      success: result.success,
      message: result.message,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  publishPostNow
};
