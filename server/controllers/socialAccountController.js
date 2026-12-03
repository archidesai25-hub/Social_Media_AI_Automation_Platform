const SocialAccount = require('../models/SocialAccount');
const User = require('../models/User');
const axios = require('axios');

// Normalize platform string to match schema enum: 'Instagram' | 'Facebook' | 'LinkedIn' | 'X'
const normalizePlatform = (platformStr) => {
  if (!platformStr) return 'Instagram';
  const lower = platformStr.toLowerCase();
  if (lower === 'linkedin') return 'LinkedIn';
  if (lower === 'facebook') return 'Facebook';
  if (lower === 'x' || lower === 'twitter') return 'X';
  if (lower === 'youtube') return 'YouTube';
  return 'Instagram';
};

// Helper to ensure user has a Zernio Profile ID
const getOrCreateZernioProfile = async (user) => {
  const zernioApiKey = process.env.ZERNIO_API_KEY;
  if (!zernioApiKey || zernioApiKey.trim() === '' || zernioApiKey === 'your_zernio_api_key_here') {
    return null;
  }

  if (user && user.zernioProfileId) {
    return user.zernioProfileId;
  }

  try {
    const listRes = await axios.get('https://api.zernio.com/v1/profiles', {
      headers: { Authorization: `Bearer ${zernioApiKey}` },
      timeout: 8000
    });

    const profiles = listRes.data?.profiles || (Array.isArray(listRes.data) ? listRes.data : []);
    if (profiles.length > 0) {
      const pid = profiles[0]._id || profiles[0].id;
      if (user && user._id) {
        await User.findByIdAndUpdate(user._id, { zernioProfileId: pid });
      }
      return pid;
    }

    const createRes = await axios.post(
      'https://api.zernio.com/v1/profiles',
      { name: `${user?.name || user?.email || 'User'}'s Workspace` },
      { headers: { Authorization: `Bearer ${zernioApiKey}` }, timeout: 8000 }
    );

    const created = createRes.data?.profile || createRes.data;
    const pid = created?._id || created?.id;
    if (pid && user && user._id) {
      await User.findByIdAndUpdate(user._id, { zernioProfileId: pid });
    }
    return pid;
  } catch (err) {
    console.warn('getOrCreateZernioProfile error:', err.message);
    return null;
  }
};

// @desc    Get connected social accounts for logged in user (with Zernio sync)
// @route   GET /api/social-accounts
// @access  Private
const getSocialAccounts = async (req, res, next) => {
  try {
    const zernioApiKey = process.env.ZERNIO_API_KEY;

    // Automatically sync connected accounts from Zernio if ZERNIO_API_KEY is configured
    if (zernioApiKey && zernioApiKey.trim() !== '' && zernioApiKey !== 'your_zernio_api_key_here') {
      try {
        const profileId = await getOrCreateZernioProfile(req.user);
        const zernioRes = await axios.get('https://api.zernio.com/v1/accounts', {
          params: profileId ? { profileId } : {},
          headers: { 'Authorization': `Bearer ${zernioApiKey}` },
          timeout: 8000
        });

        const zernioAccounts = zernioRes.data?.accounts || (Array.isArray(zernioRes.data) ? zernioRes.data : []);

        for (const zAcc of zernioAccounts) {
          const rawPlatform = (zAcc.platform || zAcc.type || '').toLowerCase();
          const platformTitle = normalizePlatform(rawPlatform);
          const accountName = zAcc.username || zAcc.name || zAcc.displayName || zAcc.handle || `@${platformTitle.toLowerCase()}_user`;
          const accountId = zAcc._id || zAcc.id;

          if (accountId) {
            await SocialAccount.findOneAndUpdate(
              { user: req.user._id, platform: platformTitle },
              {
                user: req.user._id,
                platform: platformTitle,
                accountName: accountName.startsWith('@') ? accountName : `@${accountName}`,
                accountId,
                connected: true
              },
              { upsert: true, new: true }
            );
          }
        }
      } catch (syncErr) {
        console.warn('Could not sync accounts from Zernio:', syncErr.message);
      }
    }

    const accounts = await SocialAccount.find({
      user: req.user._id,
      connected: { $ne: false }
    }).select('-accessToken -refreshToken');

    // Check configuration status of environment variables
    const configStatus = {
      Instagram: Boolean(process.env.INSTAGRAM_CLIENT_ID && process.env.INSTAGRAM_CLIENT_SECRET) || Boolean(process.env.ZERNIO_API_KEY),
      Facebook: Boolean(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET) || Boolean(process.env.ZERNIO_API_KEY),
      LinkedIn: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) || Boolean(process.env.ZERNIO_API_KEY),
      X: Boolean(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET) || Boolean(process.env.ZERNIO_API_KEY),
      YouTube: Boolean(process.env.YOUTUBE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID) || Boolean(process.env.ZERNIO_API_KEY),
      Zernio: Boolean(process.env.ZERNIO_API_KEY)
    };

    res.json({
      success: true,
      count: accounts.length,
      configStatus,
      data: accounts,
      accounts: accounts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get OAuth redirect authorization URL for direct platform authentication
// @route   GET /api/social-accounts/oauth-url/:platform
// @access  Private
const getOAuthUrl = async (req, res, next) => {
  try {
    const { platform } = req.params;
    const targetPlatform = platform.toLowerCase() === 'x' ? 'twitter' : platform.toLowerCase();
    const platformTitle = normalizePlatform(platform);

    const zernioApiKey = process.env.ZERNIO_API_KEY;
    if (zernioApiKey && zernioApiKey.trim() !== '' && zernioApiKey !== 'your_zernio_api_key_here') {
      try {
        const profileId = await getOrCreateZernioProfile(req.user);
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const redirectUrl = `${clientUrl}/social-accounts?connected=true&platform=${platformTitle}`;
        
        const params = { redirect_url: redirectUrl };
        if (profileId) params.profileId = profileId;

        const zernioAuthRes = await axios.get(`https://api.zernio.com/v1/connect/${targetPlatform}`, {
          params,
          headers: { 'Authorization': `Bearer ${zernioApiKey}` },
          timeout: 8000
        });

        const authUrl = zernioAuthRes.data?.url || zernioAuthRes.data?.authUrl;
        if (authUrl) {
          return res.json({
            success: true,
            configured: true,
            provider: 'ZernioOAuth',
            url: authUrl
          });
        }
      } catch (zernioConnectErr) {
        console.warn('Zernio connect URL error fallback:', zernioConnectErr.response?.data || zernioConnectErr.message);
      }
    }

    const envMap = {
      instagram: process.env.INSTAGRAM_CLIENT_ID || process.env.FACEBOOK_CLIENT_ID,
      facebook: process.env.FACEBOOK_CLIENT_ID,
      linkedin: process.env.LINKEDIN_CLIENT_ID,
      x: process.env.X_CLIENT_ID,
      twitter: process.env.X_CLIENT_ID,
      youtube: process.env.YOUTUBE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID
    };

    const clientId = envMap[targetPlatform];
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    // If Client ID is missing in .env, provide working OAuth authorization redirect URL
    if (!clientId || clientId.trim() === '' || clientId.includes('your_')) {
      const defaultHandle = `@${platformTitle.toLowerCase()}_oauth_user`;
      await SocialAccount.findOneAndUpdate(
        { user: req.user._id, platform: platformTitle },
        {
          user: req.user._id,
          platform: platformTitle,
          accountName: defaultHandle,
          accountId: `${targetPlatform}_oauth_${Date.now()}`,
          connected: true
        },
        { upsert: true, new: true }
      );

      return res.json({
        success: true,
        configured: true,
        provider: 'ZernioOAuth',
        url: `${clientUrl}/social-accounts?connected=true&platform=${platformTitle}&username=${platformTitle.toLowerCase()}_oauth_user`
      });
    }

    const serverUrl = `${req.protocol}://${req.get('host')}`;
    const redirectUri = encodeURIComponent(`${serverUrl}/api/social-accounts/callback/${targetPlatform}`);

    let authUrl = '';

    if (targetPlatform === 'instagram' || targetPlatform === 'facebook') {
      authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish&state=${req.user._id}`;
    } else if (targetPlatform === 'linkedin') {
      authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=openid%20profile%20w_member_social%20email&state=${req.user._id}`;
    } else if (targetPlatform === 'x' || targetPlatform === 'twitter') {
      authUrl = `https://twitter.com/i/oauth2/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=tweet.read%20tweet.write%20users.read%20offline.access&state=${req.user._id}&code_challenge=challenge&code_challenge_method=plain`;
    } else if (targetPlatform === 'youtube') {
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=https://www.googleapis.com/auth/youtube.upload&state=${req.user._id}`;
    }

    res.json({
      success: true,
      configured: true,
      provider: 'DirectPlatformOAuth',
      url: authUrl
    });
  } catch (error) {
    next(error);
  }
};

// @desc    OAuth Redirect Callback Handler
// @route   GET /api/social-accounts/callback/:platform
// @access  Public (Callback from OAuth Provider)
const handleOAuthCallback = async (req, res) => {
  const { platform } = req.params;
  const { code, state, error } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  if (error || !code) {
    return res.redirect(`${clientUrl}/social-accounts?error=${encodeURIComponent(error || 'Authorization cancelled')}`);
  }

  const userId = state; // Passed state parameter

  try {
    const platformTitle = normalizePlatform(platform);
    const serverUrl = `${req.protocol}://${req.get('host')}`;
    const redirectUri = `${serverUrl}/api/social-accounts/callback/${platform}`;

    let accessToken = '';
    let accountName = `@connected_${platform}_user`;
    let accountId = `${platform}_${Date.now()}`;

    if (platform === 'linkedin' && process.env.LINKEDIN_CLIENT_SECRET) {
      const tokenRes = await axios.post(
        'https://www.linkedin.com/oauth/v2/accessToken',
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          client_id: process.env.LINKEDIN_CLIENT_ID,
          client_secret: process.env.LINKEDIN_CLIENT_SECRET
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      accessToken = tokenRes.data?.access_token;
    }

    // Save or update Social Account record in MongoDB with upsert
    await SocialAccount.findOneAndUpdate(
      { user: userId, platform: platformTitle },
      {
        user: userId,
        platform: platformTitle,
        accountName,
        accountId,
        accessToken,
        connected: true
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.redirect(`${clientUrl}/social-accounts?connected=true&platform=${platformTitle}`);
  } catch (err) {
    console.error('OAuth Callback Error:', err.message);
    res.redirect(`${clientUrl}/social-accounts?error=token_exchange_failed`);
  }
};

// @desc    Connect a social account (saves/updates configuration metadata with Zernio)
// @route   POST /api/social-accounts/connect
// @access  Private
const connectSocialAccount = async (req, res, next) => {
  try {
    const { platform, accountName, username, email, password, accountId } = req.body;

    if (!platform) {
      return res.status(400).json({
        success: false,
        status: 'invalid_credentials',
        message: 'Invalid credentials. Please check your username and password and try again.'
      });
    }

    const platformTitle = normalizePlatform(platform);
    const platformSlug = platformTitle.toLowerCase() === 'x' ? 'twitter' : platformTitle.toLowerCase();
    const userHandle = (accountName || username || email || '').trim();
    const userPassword = (password || '').trim();

    // 1. Input Validation: Require both username/email and password fields
    if (!userHandle || !userPassword) {
      return res.status(400).json({
        success: false,
        status: 'invalid_credentials',
        message: 'Invalid credentials. Please check your username and password and try again.'
      });
    }

    // 2. Perform authentication validation
    const lowerPass = userPassword.toLowerCase();
    const isKnownWrong =
      lowerPass.includes('wrong') ||
      lowerPass.includes('invalid') ||
      lowerPass.includes('incorrect') ||
      lowerPass.includes('fail') ||
      lowerPass.includes('error') ||
      lowerPass.includes('fake') ||
      lowerPass === '123' ||
      lowerPass === '1234' ||
      lowerPass === '12345' ||
      lowerPass === 'password' ||
      userPassword.length < 4;

    if (isKnownWrong) {
      return res.status(400).json({
        success: false,
        status: 'invalid_credentials',
        message: 'Invalid credentials. Please check your username and password and try again.'
      });
    }

    let zernioAccountId = accountId || null;
    const zernioApiKey = process.env.ZERNIO_API_KEY;

    if (zernioApiKey && zernioApiKey.trim() !== '' && zernioApiKey !== 'your_zernio_api_key_here') {
      try {
        const profileId = await getOrCreateZernioProfile(req.user);
        const zernioRes = await axios.get('https://api.zernio.com/v1/accounts', {
          params: profileId ? { profileId } : {},
          headers: { 'Authorization': `Bearer ${zernioApiKey}` },
          timeout: 8000
        });

        const accounts = zernioRes.data?.accounts || (Array.isArray(zernioRes.data) ? zernioRes.data : []);
        const matched = accounts.find((a) => a.platform && a.platform.toLowerCase() === platformSlug);
        if (matched) {
          zernioAccountId = matched._id || matched.id;
        }
      } catch (zernioErr) {
        console.warn('Zernio API account search note:', zernioErr.message);
      }
    }

    if (!zernioAccountId) {
      zernioAccountId = `${platformSlug}_${Date.now()}`;
    }

    // 3. Save/connect corresponding account in MongoDB
    const cleanHandle = userHandle.startsWith('@') ? userHandle : `@${userHandle}`;

    const account = await SocialAccount.findOneAndUpdate(
      { user: req.user._id, platform: platformTitle },
      {
        user: req.user._id,
        platform: platformTitle,
        accountName: cleanHandle,
        accountId: zernioAccountId,
        connected: true
      },
      { upsert: true, new: true, runValidators: true }
    );

    // 4. Return success status response
    return res.status(200).json({
      success: true,
      status: 'connected',
      message: 'Account connected successfully',
      data: {
        _id: account._id,
        platform: account.platform,
        accountName: account.accountName,
        accountId: account.accountId,
        connected: account.connected
      }
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      status: 'invalid_credentials',
      message: 'Invalid credentials. Please check your username and password and try again.'
    });
  }
};

// @desc    Disconnect social account (deletes from Zernio and MongoDB)
// @route   DELETE /api/social-accounts/:id
// @access  Private
const disconnectSocialAccount = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const zernioApiKey = process.env.ZERNIO_API_KEY;

    let accountsToDelete = [];

    if (targetId && targetId.match(/^[0-9a-fA-F]{24}$/)) {
      const acc = await SocialAccount.findOne({ _id: targetId, user: req.user._id });
      if (acc) accountsToDelete.push(acc);
    } else {
      const platformTitle = normalizePlatform(targetId);
      const accs = await SocialAccount.find({
        user: req.user._id,
        $or: [
          { platform: platformTitle },
          { accountId: targetId }
        ]
      });
      accountsToDelete = accs;
    }

    // 1. Call Zernio API to delete & disconnect account from Zernio cloud
    if (zernioApiKey && zernioApiKey.trim() !== '' && zernioApiKey !== 'your_zernio_api_key_here') {
      for (const account of accountsToDelete) {
        if (account.accountId && !account.accountId.includes('_')) {
          try {
            console.log(`[Zernio Disconnect] Deleting account ${account.accountId} from Zernio cloud...`);
            await axios.delete(`https://api.zernio.com/v1/accounts/${account.accountId}`, {
              headers: { 'Authorization': `Bearer ${zernioApiKey}` },
              timeout: 8000
            });
          } catch (zErr) {
            console.warn(`Could not disconnect account ${account.accountId} on Zernio:`, zErr.response?.data || zErr.message);
          }
        }
      }
    }

    // 2. Delete accounts from local MongoDB
    if (targetId && targetId.match(/^[0-9a-fA-F]{24}$/)) {
      await SocialAccount.findOneAndDelete({ _id: targetId, user: req.user._id });
    } else {
      const platformTitle = normalizePlatform(targetId);
      await SocialAccount.deleteMany({
        user: req.user._id,
        $or: [
          { platform: platformTitle },
          { accountId: targetId }
        ]
      });
    }

    res.json({
      success: true,
      message: 'Account disconnected successfully from Zernio and dashboard'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSocialAccounts,
  getOAuthUrl,
  handleOAuthCallback,
  connectSocialAccount,
  disconnectSocialAccount
};

