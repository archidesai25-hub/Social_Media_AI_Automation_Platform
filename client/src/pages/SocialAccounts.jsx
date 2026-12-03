import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  Plus,
  CheckCircle2,
  AlertCircle,
  Unplug,
  X,
  ExternalLink,
  Loader2
} from 'lucide-react';
import Toast from '../components/Toast';
import SocialOAuthModal from '../components/SocialOAuthModal';

const TwitterIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const FacebookIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const YoutubeIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const PLATFORMS = [
  { id: 'instagram', name: 'Instagram', titleName: 'Instagram', icon: InstagramIcon, description: 'Share photos, reels and stories' },
  { id: 'facebook', name: 'Facebook', titleName: 'Facebook', icon: FacebookIcon, description: 'Manage your pages and profile' },
  { id: 'linkedin', name: 'LinkedIn', titleName: 'LinkedIn', icon: LinkedInIcon, description: 'Publish to your profile & company pages' },
  { id: 'twitter', name: 'Twitter / X', titleName: 'X', icon: TwitterIcon, description: 'Post tweets, threads, and media' },
  { id: 'youtube', name: 'YouTube', titleName: 'YouTube', icon: YoutubeIcon, description: 'Upload short videos & channel posts' }
];

const SocialAccounts = () => {
  const [searchParams] = useSearchParams();
  const [accounts, setAccounts] = useState(() => {
    const saved = localStorage.getItem('connected_social_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [showPlatformPicker, setShowPlatformPicker] = useState(false);
  const [oauthModalOpen, setOauthModalOpen] = useState(false);
  const [selectedPlatformTitle, setSelectedPlatformTitle] = useState('Instagram');
  const [connecting, setConnecting] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchAccounts = async (isSync = false, platformKey = '', successMsg = '') => {
    try {
      if (isSync) {
        const label = platformKey ? platformKey.charAt(0).toUpperCase() + platformKey.slice(1) : 'Social Media';
        setToast({ type: 'info', message: `Syncing ${label} account...` });
        try {
          await api.get('/social-accounts/sync');
        } catch (e) {}
        setToast({ type: 'success', message: successMsg || 'Accounts synced!' });
      }

      const res = await api.get('/social-accounts');
      const accountList = res.data?.data || res.data?.accounts || (Array.isArray(res.data) ? res.data : []);
      if (Array.isArray(accountList)) {
        const activeAccounts = accountList.filter((a) => a && a.connected !== false);
        setAccounts(activeAccounts);
        localStorage.setItem('connected_social_accounts', JSON.stringify(activeAccounts));
      }
    } catch (err) {
      console.warn('Fetch accounts note:', err.message);
    }
  };

  useEffect(() => {
    const connectedPlatform = searchParams.get('connected');
    const connectedUsername = searchParams.get('username');
    const errorMsg = searchParams.get('error');

    window.history.replaceState({}, document.title, window.location.pathname);

    if (connectedPlatform) {
      const label = connectedPlatform.charAt(0).toUpperCase() + connectedPlatform.slice(1);
      const handle = connectedUsername ? ` (@${connectedUsername})` : '';
      fetchAccounts(true, connectedPlatform, `${label}${handle} connected!`);
    } else if (errorMsg) {
      setToast({ type: 'error', message: `Connection failed: ${decodeURIComponent(errorMsg)}` });
      fetchAccounts();
    } else {
      fetchAccounts();
    }
  }, [searchParams]);

  const handleSelectPlatformToConnect = (platformId) => {
    const targetPlatform = PLATFORMS.find((p) => p.id === platformId);
    const title = targetPlatform ? targetPlatform.titleName : 'Instagram';
    
    setShowPlatformPicker(false);
    setSelectedPlatformTitle(title);
    setOauthModalOpen(true);
  };

  const handleDisconnect = async (accountId, platformName = '') => {
    const confirm = window.confirm('Are you sure you want to disconnect this account?');
    if (!confirm) return;

    setAccounts((prev) => {
      const prevArr = Array.isArray(prev) ? prev : [];
      const filtered = prevArr.filter((a) => {
        if (!a || typeof a !== 'object') return false;
        if (accountId && (a._id === accountId || a.accountId === accountId)) return false;
        if (platformName && a.platform?.toLowerCase() === platformName.toLowerCase()) return false;
        return true;
      });
      localStorage.setItem('connected_social_accounts', JSON.stringify(filtered));
      return filtered;
    });

    setToast({ type: 'success', message: 'Account disconnected successfully' });

    try {
      await api.delete(`/social-accounts/${accountId || platformName}`);
      fetchAccounts();
    } catch (error) {
      console.warn('Disconnect note:', error?.message);
    }
  };

  const isPlatformConnected = (platformId) => {
    if (!Array.isArray(accounts)) return false;
    const targetMeta = PLATFORMS.find((p) => p.id === platformId);
    return accounts.some((a) => {
      if (!a || typeof a !== 'object' || a.connected === false) return false;
      const aPlat = (a.platform || '').toLowerCase();
      const pId = (platformId || '').toLowerCase();
      if (aPlat === pId) return true;
      if (pId === 'twitter' && (aPlat === 'x' || aPlat === 'twitter')) return true;
      if (targetMeta && targetMeta.titleName && aPlat === targetMeta.titleName.toLowerCase()) return true;
      return false;
    });
  };

  const connectedIds = Array.isArray(PLATFORMS) && Array.isArray(accounts)
    ? PLATFORMS.filter((p) => isPlatformConnected(p.id)).map((p) => p.id)
    : [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12 animate-in fade-in duration-300">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Connected Accounts</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {connectedIds.length} of {PLATFORMS.length} platforms connected
          </p>
        </div>
        <button
          onClick={() => setShowPlatformPicker(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium transition-all w-full sm:w-auto justify-center shadow-md shadow-red-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Connect Account
        </button>
      </div>

      {/* Platform Picker Modal */}
      {showPlatformPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shadow-xs">
              <h3 className="text-slate-800 dark:text-slate-200 font-bold text-base">Choose a Platform</h3>
              <button
                onClick={() => setShowPlatformPicker(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform list */}
            <div className="p-6 flex flex-col gap-2">
              {PLATFORMS.map((p) => {
                const isConnected = connectedIds.includes(p.id);
                const Icon = p.icon;

                return (
                  <button
                    key={p.id}
                    disabled={isConnected}
                    onClick={() => handleSelectPlatformToConnect(p.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      isConnected
                        ? 'border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 cursor-default'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    {/* Icon */}
                    <div className="p-2 shrink-0">
                      <Icon className={`w-5 h-5 ${isConnected ? 'text-red-600' : 'text-slate-500 dark:text-slate-400'}`} />
                    </div>

                    {/* Label */}
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold ${isConnected ? 'text-red-700 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{isConnected ? 'Already connected' : p.description}</div>
                    </div>

                    {/* Status */}
                    {isConnected && <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0" />}
                    {!isConnected && <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Social OAuth Login Credentials Modal */}
      <SocialOAuthModal
        platform={selectedPlatformTitle}
        isOpen={oauthModalOpen}
        onClose={() => setOauthModalOpen(false)}
        onConnected={(newAccount) => {
          setAccounts((prev) => {
            const filtered = prev.filter((a) => a && a.platform && a.platform.toLowerCase() !== selectedPlatformTitle.toLowerCase());
            const next = newAccount && newAccount.platform ? [...filtered, newAccount] : filtered;
            localStorage.setItem('connected_social_accounts', JSON.stringify(next));
            return next;
          });
          fetchAccounts();
        }}
      />

      {/* Connected Accounts List */}
      {accounts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center py-20 px-6">
          <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-700">
            <Plus className="w-6 h-6 text-slate-500 opacity-50" />
          </div>
          <p className="text-slate-700 dark:text-slate-200 text-lg font-bold">No accounts connected</p>
          <p className="text-sm text-slate-400 mt-1 max-w-xs text-center leading-relaxed">
            Connect your first social platform to start scheduling and automating your content.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {accounts.map((account, index) => {
            if (!account || typeof account !== 'object') return null;
            const platformLower = (account.platform || '').toLowerCase();
            const meta =
              PLATFORMS.find((p) => p.id === platformLower || (p.id === 'twitter' && (platformLower === 'x' || platformLower === 'twitter'))) || {
                name: account.platform || 'Social Platform',
                icon: TwitterIcon
              };
            const Icon = meta.icon || TwitterIcon;

            return (
              <div
                key={account._id || index}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
              >
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-slate-900 dark:text-white font-bold truncate text-sm">
                    {account.accountName || account.handle || `@${(account.platform || 'platform').toLowerCase()}_user`}
                  </div>
                  <div className="text-sm text-slate-500 mt-0.5">{meta.name || account.platform || 'Platform'}</div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {account.connected !== false ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs text-emerald-600 font-medium">Connected</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-amber-600 font-medium">Disconnected</span>
                    </>
                  )}
                </div>

                <button
                  onClick={() => handleDisconnect(account._id, account.platform)}
                  title="Disconnect account"
                  className="ml-2 p-1.5 rounded-lg text-slate-300 hover:text-red-500 transition-all cursor-pointer"
                >
                  <Unplug className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SocialAccounts;
