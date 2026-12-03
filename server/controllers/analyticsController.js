const Analytics = require('../models/Analytics');
const Post = require('../models/Post');
const SocialAccount = require('../models/SocialAccount');

// @desc    Get analytics metrics and performance charts
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res, next) => {
  try {
    const userPosts = await Post.find({ user: req.user._id });
    const publishedCount = userPosts.filter(p => p.status === 'Published').length;
    const scheduledCount = userPosts.filter(p => p.status === 'Scheduled').length;
    const draftCount = userPosts.filter(p => p.status === 'Draft').length;

    // Compute real posting activity per day over the last 14 days
    const postingActivity = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    let activePostingDays = 0;

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);

      const startOfDay = new Date(d);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(d);
      endOfDay.setHours(23, 59, 59, 999);

      const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const fullDateStr = d.toISOString().split('T')[0];

      // Find posts created, published, or scheduled for this date
      const daysPosts = userPosts.filter(p => {
        const pDate = new Date(p.scheduledAt || p.publishedAt || p.createdAt);
        return pDate >= startOfDay && pDate <= endOfDay;
      });

      const postsCount = daysPosts.length;
      const publishedOnDay = daysPosts.filter(p => p.status === 'Published').length;
      const scheduledOnDay = daysPosts.filter(p => p.status === 'Scheduled').length;
      const draftOnDay = daysPosts.filter(p => p.status === 'Draft').length;
      const posted = postsCount > 0;

      if (posted) activePostingDays++;

      postingActivity.push({
        date: dateLabel,
        fullDate: fullDateStr,
        postsCount,
        publishedCount: publishedOnDay,
        scheduledCount: scheduledOnDay,
        draftCount: draftOnDay,
        posted,
        statusText: posted ? `Posted (${postsCount} post${postsCount > 1 ? 's' : ''})` : 'No Posts'
      });
    }

    const totals = {
      totalPosts: userPosts.length,
      publishedPosts: publishedCount,
      scheduledPosts: scheduledCount,
      draftPosts: draftCount,
      activePostingDays,
      totalDays: 14
    };

    res.json({
      success: true,
      data: {
        totals,
        postingActivity,
        timeSeries: postingActivity // For compatibility
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics };
