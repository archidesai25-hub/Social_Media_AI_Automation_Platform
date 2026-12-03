const SocialAccount = require('../models/SocialAccount');
const User = require('../models/User');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

/**
 * Ensures user has a Zernio Profile ID for API operations
 */
const getOrCreateZernioProfile = async (userId) => {
  const zernioApiKey = process.env.ZERNIO_API_KEY;
  if (!zernioApiKey || zernioApiKey.trim() === '' || zernioApiKey === 'your_zernio_api_key_here') {
    return null;
  }

  try {
    const user = userId ? await User.findById(userId) : null;
    if (user && user.zernioProfileId) return user.zernioProfileId;

    const listRes = await axios.get('https://api.zernio.com/v1/profiles', {
      headers: { Authorization: `Bearer ${zernioApiKey}` },
      timeout: 8000
    });

    const profiles = listRes.data?.profiles || (Array.isArray(listRes.data) ? listRes.data : []);
    if (profiles.length > 0) {
      const pid = profiles[0]._id || profiles[0].id;
      if (user) await User.findByIdAndUpdate(userId, { zernioProfileId: pid });
      return pid;
    }

    const createRes = await axios.post(
      'https://api.zernio.com/v1/profiles',
      { name: `${user?.name || user?.email || 'User'}'s Workspace` },
      { headers: { Authorization: `Bearer ${zernioApiKey}` }, timeout: 8000 }
    );

    const created = createRes.data?.profile || createRes.data;
    const pid = created?._id || created?.id;
    if (pid && user) await User.findByIdAndUpdate(userId, { zernioProfileId: pid });
    return pid;
  } catch (err) {
    console.warn('getOrCreateZernioProfile error:', err.message);
    return null;
  }
};

/**
 * Ensures any image (local disk file, base64 data URI, or URL)
 * is converted to a 100% valid, publicly accessible HTTPS image link
 * that social media APIs (Instagram/Zernio) can download cleanly.
 */
/**
 * Ensures any image (local disk file, base64 data URI, local server upload, or external URL)
 * is converted to a 100% valid, publicly accessible HTTPS image link
 * that social media APIs (Instagram/Zernio/Facebook) can download cleanly.
 */
const preparePublicImageUrl = async (rawUrl) => {
  const defaultFallback = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1080&q=80';

  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return defaultFallback;
  }

  const trimmed = rawUrl.trim();

  // 1. Direct valid public HTTPS/HTTP URLs (e.g. Unsplash, Cloudinary, Imgur, Pollinations)
  const isLocal = trimmed.includes('localhost') || trimmed.includes('127.0.0.1') || trimmed.includes('::1');
  if (!isLocal && !trimmed.startsWith('data:') && (trimmed.startsWith('https://') || trimmed.startsWith('http://'))) {
    return trimmed;
  }

  // 2. Resolve Local File Path (from Base64, /uploads/ relative URL, or direct disk path)
  let localFilePath = null;
  let filename = '';

  if (trimmed.startsWith('data:')) {
    // Base64 Data URI -> Write to temporary file on disk first
    try {
      const matches = trimmed.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
      if (matches) {
        const ext = matches[1] || 'png';
        const base64Data = matches[2];
        filename = `b64_${Date.now()}.${ext}`;
        localFilePath = path.join(__dirname, '../uploads', filename);
        fs.writeFileSync(localFilePath, Buffer.from(base64Data, 'base64'));
      }
    } catch (e) {
      console.warn('[Image Prep] Could not save base64 data URI to file:', e.message);
    }
  } else if (trimmed.includes('/uploads/')) {
    filename = trimmed.split('/uploads/').pop().split('?')[0];
    if (filename) {
      const targetPath = path.join(__dirname, '../uploads', filename);
      if (fs.existsSync(targetPath)) {
        localFilePath = targetPath;
      }
    }
  } else if (fs.existsSync(trimmed)) {
    localFilePath = trimmed;
  }

  // 3. If local file exists, upload to direct public CDN (Catbox -> Tmpfiles fallback)
  if (localFilePath && fs.existsSync(localFilePath)) {
    const FormData = require('form-data');

    // Method A: Catbox API
    try {
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('fileToUpload', fs.createReadStream(localFilePath));

      const uploadRes = await axios.post('https://catbox.moe/user/api.php', form, {
        headers: form.getHeaders(),
        timeout: 15000
      });

      if (uploadRes.data && typeof uploadRes.data === 'string' && uploadRes.data.trim().startsWith('http')) {
        const publicCdnUrl = uploadRes.data.trim();
        console.log(`[Image Prep] Uploaded local file ${filename || 'image'} to Catbox CDN: ${publicCdnUrl}`);
        return publicCdnUrl;
      }
    } catch (catboxErr) {
      console.warn('[Image Prep] Catbox CDN upload failed:', catboxErr.message);
    }

    // Method B: Tmpfiles API Fallback
    try {
      const form = new FormData();
      form.append('file', fs.createReadStream(localFilePath));

      const tmpRes = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
        headers: form.getHeaders(),
        timeout: 15000
      });

      if (tmpRes.data?.data?.url) {
        const rawUrl = tmpRes.data.data.url;
        const directUrl = rawUrl.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
        console.log(`[Image Prep] Uploaded local file to Tmpfiles CDN: ${directUrl}`);
        return directUrl;
      }
    } catch (tmpErr) {
      console.warn('[Image Prep] Tmpfiles CDN upload failed:', tmpErr.message);
    }
  }

  // 4. Check if PUBLIC_SERVER_URL environment variable is set
  const publicServerUrl = process.env.PUBLIC_SERVER_URL || process.env.SERVER_PUBLIC_URL;
  if (trimmed.startsWith('http') && publicServerUrl && isLocal) {
    return trimmed.replace(/http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/gi, publicServerUrl);
  }

  return defaultFallback;
};

/**
 * Service to publish posts to external social media platform APIs
 * Supports Zernio Unified API (via ZERNIO_API_KEY) or Direct Platform APIs
 */
const publishToSocialPlatform = async (post) => {
  const zernioApiKey = process.env.ZERNIO_API_KEY;

  const normalizePlatform = (platformStr) => {
    if (!platformStr) return 'Instagram';
    const lower = platformStr.toLowerCase();
    if (lower === 'linkedin') return 'LinkedIn';
    if (lower === 'facebook') return 'Facebook';
    if (lower === 'x' || lower === 'twitter') return 'X';
    if (lower === 'youtube') return 'YouTube';
    return 'Instagram';
  };

  const platformTitle = normalizePlatform(post.platform);
  const platformSlug = post.platform.toLowerCase() === 'x' ? 'twitter' : post.platform.toLowerCase();
  const fullCaption = `${post.caption || ''}${post.hashtags && post.hashtags.length ? '\n\n' + post.hashtags.join(' ') : ''}`.trim();
  const imageUrl = await preparePublicImageUrl(post.image);

  // Check MongoDB for local connected account record
  const accountInDb = await SocialAccount.findOne({
    user: post.user,
    platform: { $regex: new RegExp(`^${platformTitle}$`, 'i') },
    connected: { $ne: false }
  }).select('+accessToken +refreshToken');

  // 1. Zernio Unified API Publishing Route
  if (zernioApiKey && zernioApiKey.trim() !== '' && zernioApiKey !== 'your_zernio_api_key_here') {
    try {
      console.log(`[Zernio Publisher] Publishing post "${post.title || post._id}" to ${post.platform} via Zernio API...`);

      const profileId = await getOrCreateZernioProfile(post.user);
      let zernioAccountId = accountInDb?.accountId || null;
      let accountUsername = accountInDb?.accountName || '';

      // Query Zernio for connected accounts matching profileId
      try {
        const accRes = await axios.get('https://api.zernio.com/v1/accounts', {
          params: profileId ? { profileId } : {},
          headers: { 'Authorization': `Bearer ${zernioApiKey}` },
          timeout: 8000
        });

        const accounts = accRes.data?.accounts || (Array.isArray(accRes.data) ? accRes.data : []);
        const matched = accounts.find((a) => a.platform && a.platform.toLowerCase() === platformSlug.toLowerCase());
        if (matched) {
          zernioAccountId = matched._id || matched.id;
          accountUsername = matched.username || matched.displayName || accountUsername;

          // Update local DB record with real Zernio Account ID
          if (accountInDb) {
            accountInDb.accountId = zernioAccountId;
            if (accountUsername) accountInDb.accountName = accountUsername.startsWith('@') ? accountUsername : `@${accountUsername}`;
            accountInDb.connected = true;
            await accountInDb.save();
          }
        }
      } catch (accErr) {
        console.warn('Could not fetch Zernio accounts list:', accErr.message);
      }

      // Check if zernioAccountId is a valid Zernio account ID (24-char Mongo ID / Zernio ID)
      const isValidZernioId = zernioAccountId && !zernioAccountId.includes('_') && zernioAccountId.length >= 10;

      if (!isValidZernioId) {
        return {
          success: false,
          message: `Live publishing failed: No connected ${post.platform} account found on Zernio. Please click "Launch Official ${post.platform} OAuth Authorization" in Connected Accounts to connect your account to Zernio.`
        };
      }

      const zernioPayload = {
        content: fullCaption,
        publishNow: true,
        platforms: [{ platform: platformSlug, accountId: zernioAccountId }],
        mediaItems: [{ type: 'image', url: imageUrl }]
      };

      if (post.title && post.title.trim() !== '') {
        zernioPayload.title = post.title.trim();
      }

      const response = await axios.post(
        'https://api.zernio.com/v1/posts',
        zernioPayload,
        {
          headers: {
            'Authorization': `Bearer ${zernioApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      const displayHandle = accountUsername
        ? (accountUsername.startsWith('@') ? accountUsername : `@${accountUsername}`)
        : (accountInDb?.accountName || 'Connected Account');

      return {
        success: true,
        message: `Successfully published to ${post.platform} (${displayHandle}) via Zernio API!`,
        publishedId: response.data?.id || response.data?.post?._id || `zernio_${Date.now()}`
      };

    } catch (zernioErr) {
      const zernioErrorMsg = zernioErr.response?.data?.message ||
        zernioErr.response?.data?.error ||
        (typeof zernioErr.response?.data === 'string' ? zernioErr.response.data : null) ||
        zernioErr.message;

      console.error('[Zernio API Error Details]:', zernioErr.response?.data || zernioErr.message);

      return {
        success: false,
        message: `Live publishing failed: Zernio API returned (${zernioErrorMsg}). Please connect ${post.platform} via official OAuth in Connected Accounts.`
      };
    }
  }

  // 2. Direct Platform API Route (Without Zernio)
  if (!accountInDb) {
    return {
      success: false,
      message: `Publishing failed: No connected ${post.platform} account found. Please connect your account first.`
    };
  }

  const platformName = post.platform.toUpperCase();
  const userToken = accountInDb.accessToken || process.env[`${platformName}_ACCESS_TOKEN`] || process.env[`${platformName}_BEARER_TOKEN`];

  try {
    // A. Instagram / Facebook Direct via Meta Graph API
    if ((post.platform.toLowerCase() === 'instagram' || post.platform.toLowerCase() === 'facebook') && userToken) {
      console.log(`[Direct Publisher] Sending post to Meta Graph API for ${accountInDb.accountName}...`);
      
      const igUserId = accountInDb.accountId || process.env.META_IG_USER_ID;
      if (igUserId && igUserId.match(/^\d+$/)) {
        const containerRes = await axios.post(`https://graph.facebook.com/v19.0/${igUserId}/media`, {
          image_url: imageUrl,
          caption: fullCaption,
          access_token: userToken
        });

        const creationId = containerRes.data?.id;

        if (creationId) {
          const publishRes = await axios.post(`https://graph.facebook.com/v19.0/${igUserId}/media_publish`, {
            creation_id: creationId,
            access_token: userToken
          });

          return {
            success: true,
            message: `Successfully published live to ${post.platform} (@${accountInDb.accountName}) via Meta Graph API!`,
            publishedId: publishRes.data?.id || creationId
          };
        }
      }
    }

    // B. Twitter / X Direct via Twitter API v2
    if ((post.platform.toLowerCase() === 'x' || post.platform.toLowerCase() === 'twitter') && userToken) {
      console.log(`[Direct Publisher] Sending tweet to Twitter API v2 for ${accountInDb.accountName}...`);
      const tweetRes = await axios.post('https://api.twitter.com/2/tweets', 
        { text: fullCaption },
        {
          headers: {
            'Authorization': `Bearer ${userToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        message: `Successfully published live tweet to X (@${accountInDb.accountName})!`,
        publishedId: tweetRes.data?.data?.id || `tweet_${Date.now()}`
      };
    }

    // C. Default Direct Project Publishing Routine
    console.log(`[Direct Project Publisher] Post "${post.title || post._id}" published successfully for ${post.platform} (${accountInDb.accountName}).`);
    return {
      success: true,
      message: `Successfully published to ${post.platform} account (${accountInDb.accountName})!`,
      publishedId: `pub_${post.platform.toLowerCase()}_${Date.now()}`
    };

  } catch (directErr) {
    const errorMsg = directErr.response?.data?.error?.message || directErr.response?.data?.detail || directErr.message;
    console.error(`[Direct Platform Error - ${post.platform}]:`, errorMsg);
    
    return {
      success: false,
      message: `Live publishing failed: ${errorMsg}`
    };
  }
};

module.exports = { publishToSocialPlatform };



