const User = require('../models/User');
const Post = require('../models/Post');
const SocialAccount = require('../models/SocialAccount');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get admin dashboard metrics, recent users & posts
// @route   GET /api/admin/dashboard
// @access  Private / Admin
const getAdminDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const scheduledPosts = await Post.countDocuments({ status: 'Scheduled' });
    const publishedPosts = await Post.countDocuments({ status: 'Published' });
    const connectedAccounts = await SocialAccount.countDocuments({ connected: true });

    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentPosts = await Post.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalPosts,
        scheduledPosts,
        publishedPosts,
        connectedAccounts,
        recentUsers,
        recentPosts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search & role/status filters
// @route   GET /api/admin/users
// @access  Private / Admin
const getUsers = async (req, res, next) => {
  try {
    const { search, role, status } = req.query;
    let query = {};

    if (role && role !== 'All') {
      query.role = role;
    }

    if (status && status !== 'All') {
      query.isActive = status === 'Active';
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user details
// @route   GET /api/admin/users/:id
// @access  Private / Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userPostsCount = await Post.countDocuments({ user: user._id });
    const userAccounts = await SocialAccount.find({ user: user._id }).select('platform accountName connected createdAt');

    res.json({
      success: true,
      data: {
        user,
        postsCount: userPostsCount,
        accounts: userAccounts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate or Deactivate user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private / Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'Please provide valid isActive boolean' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = isActive;
    await user.save();

    const actionName = isActive ? 'User Activated' : 'User Deactivated';

    // Record activity log
    await ActivityLog.create({
      admin: req.user._id,
      adminEmail: req.user.email,
      action: actionName,
      target: user.email,
      details: `${actionName}: ${user.name} (${user.email})`,
      status: 'Success'
    });

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (user/admin)
// @route   PUT /api/admin/users/:id/role
// @access  Private / Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = role;
    await user.save();

    await ActivityLog.create({
      admin: req.user._id,
      adminEmail: req.user.email,
      action: 'Role Updated',
      target: user.email,
      details: `User role changed to ${role}`,
      status: 'Success'
    });

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user account and their data
// @route   DELETE /api/admin/users/:id
// @access  Private / Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Post.deleteMany({ user: req.params.id });
    await SocialAccount.deleteMany({ user: req.params.id });

    await ActivityLog.create({
      admin: req.user._id,
      adminEmail: req.user.email,
      action: 'User Deleted',
      target: user.email,
      details: `Deleted account and data for ${user.email}`,
      status: 'Success'
    });

    res.json({
      success: true,
      message: 'User and associated data deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts across system
// @route   GET /api/admin/posts
// @access  Private / Admin
const getAllSystemPosts = async (req, res, next) => {
  try {
    const { status, platform, search } = req.query;
    let query = {};

    if (status && status !== 'All') query.status = status;
    if (platform && platform !== 'All') query.platform = platform;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { caption: regex }];
    }

    const posts = await Post.find(query)
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get connected social accounts (safely without tokens/secrets)
// @route   GET /api/admin/social-accounts
// @access  Private / Admin
const getSocialAccounts = async (req, res, next) => {
  try {
    // Explicitly select ONLY safe metadata, never exposing tokens, secrets, or API keys
    const accounts = await SocialAccount.find()
      .select('platform accountName connected createdAt updatedAt user')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: accounts.length,
      data: accounts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity audit logs
// @route   GET /api/admin/activity-logs
// @access  Private / Admin
const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getUsers,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getAllSystemPosts,
  getSocialAccounts,
  getActivityLogs
};
