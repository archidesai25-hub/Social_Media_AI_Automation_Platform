import React, { useState } from 'react';
import api from '../services/api';
import { X, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Toast from './Toast';

const SocialOAuthModal = ({ platform, isOpen, onClose, onConnected }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Connecting...');
  const [errorMessage, setErrorMessage] = useState('');
  const [toast, setToast] = useState(null);

  if (!isOpen || !platform) return null;

  const platformThemes = {
    Instagram: {
      bgHeader: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
      btnBg: 'bg-gradient-to-r from-pink-500 via-rose-500 to-yellow-500',
      title: 'Instagram Login & Authentication',
      placeholder: 'Username, phone, or email'
    },
    LinkedIn: {
      bgHeader: 'bg-[#0077b5]',
      btnBg: 'bg-[#0077b5] hover:bg-[#005a8a]',
      title: 'LinkedIn OAuth 2.0 Authorization',
      placeholder: 'Email or phone number'
    },
    X: {
      bgHeader: 'bg-[#0f1419]',
      btnBg: 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200',
      title: 'Authorize Zernio on X (Twitter)',
      placeholder: 'Phone, email, or username'
    },
    Facebook: {
      bgHeader: 'bg-[#1877f2]',
      btnBg: 'bg-[#1877f2] hover:bg-[#115cc4]',
      title: 'Facebook Page & Profile Authorization',
      placeholder: 'Email address or phone number'
    },
    YouTube: {
      bgHeader: 'bg-[#FF0000]',
      btnBg: 'bg-[#FF0000] hover:bg-[#CC0000]',
      title: 'YouTube Channel Authentication',
      placeholder: 'Channel email or Google username'
    }
  };

  const theme = platformThemes[platform] || platformThemes.Instagram;

  const handleAuthorize = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Invalid credentials. Please check your username and password and try again.');
      return;
    }

    setLoading(true);
    setLoadingText('Connecting...');

    setTimeout(() => {
      setLoadingText(`Verifying credentials with ${platform}...`);
    }, 400);

    try {
      const cleanHandle = username.trim().startsWith('@') ? username.trim() : `@${username.trim()}`;

      const res = await api.post('/social-accounts/connect', {
        platform,
        username: username.trim(),
        password: password.trim(),
        accountName: cleanHandle,
        accountId: `${platform.toLowerCase()}_${Date.now()}`
      });

      if (res.data.success) {
        setToast({ type: 'success', message: '✓ Account connected successfully' });
        if (onConnected) onConnected(res.data.data || res.data);
        setTimeout(() => {
          setUsername('');
          setPassword('');
          onClose();
        }, 1000);
      } else {
        setErrorMessage(res.data.message || 'Invalid credentials. Please check your username and password and try again.');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Invalid credentials. Please check your username and password and try again.'
      );
    } finally {
      setLoading(false);
      setLoadingText('Connecting...');
    }
  };

  const handleLaunchLiveOAuth = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await api.get(`/social-accounts/oauth-url/${platform.toLowerCase()}`);
      if (res.data.success && res.data.url) {
        window.location.href = res.data.url;
        return;
      } else {
        setErrorMessage('Could not initialize OAuth authorization session for this platform.');
      }
    } catch (err) {
      setErrorMessage('Could not fetch OAuth authorization link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden space-y-0">
        {/* Header Bar */}
        <div className="p-6 text-white text-center relative" style={{ background: theme.bgHeader }}>
          <button
            onClick={() => {
              setErrorMessage('');
              onClose();
            }}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-2 text-white font-bold text-xl">
            {platform.substring(0, 1)}
          </div>
          <h3 className="font-extrabold text-lg leading-tight">{theme.title}</h3>
          <p className="text-xs text-white/80 mt-1 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Secure Zernio Platform Connection
          </p>
        </div>

        {/* Login Credentials Body */}
        <div className="p-6 space-y-5">
          <button
            type="button"
            disabled={loading}
            onClick={handleLaunchLiveOAuth}
            className="w-full py-3 rounded-2xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-500/20 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50"
          >
            <ArrowRight className="w-4 h-4" /> Launch Official {platform} OAuth Authorization
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full"></div>
            <span className="bg-white dark:bg-slate-900 px-3 text-[10px] uppercase font-bold text-slate-400 shrink-0">
              Or Platform Credentials
            </span>
            <div className="border-t border-slate-200 dark:border-slate-800 w-full"></div>
          </div>

          {/* Inline Error Message Display */}
          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl text-red-600 dark:text-red-400 text-xs font-medium flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleAuthorize} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Username / Email
              </label>
              <input
                type="text"
                required
                disabled={loading}
                placeholder={theme.placeholder}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pr-10 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 focus:outline-none cursor-pointer p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-all ${theme.btnBg} disabled:opacity-50 cursor-pointer`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> {loadingText}
                </>
              ) : (
                <>
                  Connect Account
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            By connecting, you authorize Zernio to publish scheduled content to your {platform} profile. Passwords are encrypted and never stored in plain text.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SocialOAuthModal;

