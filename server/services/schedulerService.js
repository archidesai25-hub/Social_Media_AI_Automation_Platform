const Post = require('../models/Post');
const { publishToSocialPlatform } = require('./socialPublishService');

let schedulerInterval = null;

const checkAndPublishDuePosts = async () => {
  try {
    const now = new Date();
    const duePosts = await Post.find({
      status: 'Scheduled',
      scheduledAt: { $lte: now }
    });

    if (duePosts.length === 0) return;

    console.log(`[Scheduler] Found ${duePosts.length} due post(s) to process.`);

    for (const post of duePosts) {
      const result = await publishToSocialPlatform(post);

      if (result.success) {
        post.status = 'Published';
        post.publishedAt = now;
        post.publishLog = result.message;
      } else {
        post.status = 'Failed';
        post.publishLog = result.message;
      }

      await post.save();
      console.log(`[Scheduler] Post ${post._id} status updated to: ${post.status} (${post.publishLog})`);
    }
  } catch (error) {
    console.error('[Scheduler Error]:', error.message);
  }
};

const startScheduler = (intervalMs = 30000) => {
  if (schedulerInterval) return;
  console.log('[Scheduler Service] Background post publisher started (checking every 30s)...');
  checkAndPublishDuePosts();
  schedulerInterval = setInterval(checkAndPublishDuePosts, intervalMs);
};

const stopScheduler = () => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log('[Scheduler Service] Background post publisher stopped.');
  }
};

module.exports = {
  startScheduler,
  stopScheduler,
  checkAndPublishDuePosts
};
