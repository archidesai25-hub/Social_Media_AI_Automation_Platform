const express = require('express');
const router = express.Router();
const {
  getSocialAccounts,
  getOAuthUrl,
  handleOAuthCallback,
  connectSocialAccount,
  disconnectSocialAccount
} = require('../controllers/socialAccountController');
const { protect } = require('../middleware/authMiddleware');

// OAuth Callback Route (Public callback from OAuth provider)
router.get('/callback/:platform', handleOAuthCallback);

// Private Routes
router.use(protect);

router.get('/oauth-url/:platform', getOAuthUrl);

router.post('/connect', connectSocialAccount);

router.route('/')
  .get(getSocialAccounts)
  .post(connectSocialAccount);

router.route('/:id')
  .delete(disconnectSocialAccount);

module.exports = router;
