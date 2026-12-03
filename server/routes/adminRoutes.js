const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getUsers,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getAllSystemPosts,
  getSocialAccounts,
  getActivityLogs
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// Protect ALL admin routes with JWT auth AND Admin role verification
router.use(protect);
router.use(admin);

router.get('/dashboard', getAdminDashboard);
router.get('/stats', getAdminDashboard); // Alias for compatibility
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/status', updateUserStatus);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/posts', getAllSystemPosts);
router.get('/social-accounts', getSocialAccounts);
router.get('/activity-logs', getActivityLogs);

module.exports = router;
