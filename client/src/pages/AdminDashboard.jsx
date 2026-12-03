import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  LayoutDashboard,
  Users,
  FileText,
  Share2,
  FileCheck,
  LogOut,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Shield,
  Clock,
  AlertTriangle,
  RefreshCw,
  X,
  Filter
} from 'lucide-react';
import Toast from '../components/Toast';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard' | 'users' | 'posts' | 'social-accounts' | 'activity-logs'

  // Data states
  const [dashboardData, setDashboardData] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [postsList, setPostsList] = useState([]);
  const [socialAccountsList, setSocialAccountsList] = useState([]);
  const [activityLogsList, setActivityLogsList] = useState([]);

  // Loaders
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Filters & Search
  const [userSearch, setUserSearch] = useState('');
  const [postSearch, setPostSearch] = useState('');
  const [postStatusFilter, setPostStatusFilter] = useState('All');

  // Modals & Dialogs
  const [selectedUserModal, setSelectedUserModal] = useState(null);
  const [selectedPostModal, setSelectedPostModal] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null); // { user, targetStatus }

  // 1. Fetch Dashboard summary
  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to fetch dashboard data' });
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch Users list
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (userSearch.trim()) params.search = userSearch.trim();
      const res = await api.get('/admin/users', { params });
      if (res.data.success) {
        setUsersList(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to fetch user directory' });
    } finally {
      setLoading(false);
    }
  };

  // 3. Fetch Posts list
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (postSearch.trim()) params.search = postSearch.trim();
      if (postStatusFilter !== 'All') params.status = postStatusFilter;
      const res = await api.get('/admin/posts', { params });
      if (res.data.success) {
        setPostsList(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to fetch posts list' });
    } finally {
      setLoading(false);
    }
  };

  // 4. Fetch Social Accounts
  const fetchSocialAccounts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/social-accounts');
      if (res.data.success) {
        setSocialAccountsList(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to fetch social account connections' });
    } finally {
      setLoading(false);
    }
  };

  // 5. Fetch Activity Logs
  const fetchActivityLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/activity-logs');
      if (res.data.success) {
        setActivityLogsList(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to fetch activity logs' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeSection === 'dashboard') fetchDashboard();
    if (activeSection === 'users') fetchUsers();
    if (activeSection === 'posts') fetchPosts();
    if (activeSection === 'social-accounts') fetchSocialAccounts();
    if (activeSection === 'activity-logs') fetchActivityLogs();
  }, [activeSection, userSearch, postSearch, postStatusFilter]);

  // Handle User View Modal
  const handleViewUser = async (userId) => {
    try {
      const res = await api.get(`/admin/users/${userId}`);
      if (res.data.success) {
        setSelectedUserModal(res.data.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to load user details' });
    }
  };

  // Handle User Status Toggle (Activate / Deactivate)
  const handleToggleUserStatus = async () => {
    if (!confirmDialog) return;
    const { user, targetStatus } = confirmDialog;
    setConfirmDialog(null);

    try {
      const res = await api.patch(`/admin/users/${user._id}/status`, { isActive: targetStatus });
      if (res.data.success) {
        setToast({
          type: 'success',
          message: `User ${user.name} has been ${targetStatus ? 'activated' : 'deactivated'} successfully.`
        });
        if (activeSection === 'users') fetchUsers();
        if (activeSection === 'dashboard') fetchDashboard();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to update user status' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* SECTION 8: ADMIN SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-5 shadow-xs">
        <div className="space-y-6">
          {/* Header Branding */}
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md">
              A
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900 tracking-tight">ADMIN PANEL</h2>
              <p className="text-[10px] text-slate-500 font-medium">SaaS System Control</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveSection('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSection === 'dashboard'
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveSection('users')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSection === 'users'
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Users</span>
            </button>

            <button
              onClick={() => setActiveSection('posts')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSection === 'posts'
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Posts</span>
            </button>

            <button
              onClick={() => setActiveSection('social-accounts')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSection === 'social-accounts'
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span>Social Accounts</span>
            </button>

            <button
              onClick={() => setActiveSection('activity-logs')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeSection === 'activity-logs'
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>Activity Logs</span>
            </button>
          </nav>
        </div>

        {/* Logout Button */}
        <div className="pt-6 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-bold text-slate-900 capitalize">{activeSection.replace('-', ' ')}</h1>
            <p className="text-xs text-slate-500">Simple SaaS Administrative Controls</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> System Online
          </span>
        </div>

        {/* 1. DASHBOARD SECTION */}
        {activeSection === 'dashboard' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">Total Users</span>
                  <Users className="w-5 h-5 text-indigo-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900">{dashboardData?.totalUsers || 0}</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">Total Posts</span>
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900">{dashboardData?.totalPosts || 0}</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">Scheduled Posts</span>
                  <Clock className="w-5 h-5 text-sky-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900">{dashboardData?.scheduledPosts || 0}</p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-semibold">Connected Accounts</span>
                  <Share2 className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-3xl font-bold text-slate-900">{dashboardData?.connectedAccounts || 0}</p>
              </div>
            </div>

            {/* Recent Users & Recent Posts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">Recent Users</h3>
                  <button onClick={() => setActiveSection('users')} className="text-xs font-semibold text-indigo-600 hover:underline">
                    View All Users →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {dashboardData?.recentUsers?.map((u) => (
                    <div key={u._id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-slate-500 text-[11px]">{u.email}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        u.isActive !== false ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Posts */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">Recent Posts</h3>
                  <button onClick={() => setActiveSection('posts')} className="text-xs font-semibold text-indigo-600 hover:underline">
                    View All Posts →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {dashboardData?.recentPosts?.map((p) => (
                    <div key={p._id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="max-w-xs truncate">
                        <p className="font-bold text-slate-900 truncate">{p.title || p.caption}</p>
                        <p className="text-slate-500 text-[11px]">{p.user?.email || 'User'} • {p.platform}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. USERS MANAGEMENT SECTION */}
        {activeSection === 'users' && (
          <div className="space-y-6">
            {/* Search Box */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full text-xs bg-transparent outline-none text-slate-800 placeholder-slate-400"
              />
            </div>

            {/* Users Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Joined Date</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/60 transition-all">
                      <td className="p-4 font-bold text-slate-900">{u.name}</td>
                      <td className="p-4 text-slate-600">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          u.isActive !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewUser(u._id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>

                          {u.isActive !== false ? (
                            <button
                              onClick={() => setConfirmDialog({ user: u, targetStatus: false })}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-[11px] flex items-center gap-1 border border-rose-200"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmDialog({ user: u, targetStatus: true })}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-[11px] flex items-center gap-1 border border-emerald-200"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. POST MANAGEMENT SECTION */}
        {activeSection === 'posts' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="w-full sm:w-80 flex items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  className="w-full text-xs bg-transparent outline-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Status Filter:</span>
                <select
                  value={postStatusFilter}
                  onChange={(e) => setPostStatusFilter(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Published">Published</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>

            {/* Posts Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Content</th>
                    <th className="p-4">Platform</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Scheduled Date</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {postsList.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/60 transition-all">
                      <td className="p-4 font-bold text-slate-900">{p.user?.name || 'User'}</td>
                      <td className="p-4 text-slate-700 max-w-xs truncate">{p.caption}</td>
                      <td className="p-4 font-semibold text-indigo-600">{p.platform}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          p.status === 'Published' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          p.status === 'Scheduled' ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">
                        {p.scheduledAt ? new Date(p.scheduledAt).toLocaleString() : 'N/A'}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedPostModal(p)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. SOCIAL MEDIA MONITORING SECTION */}
        {activeSection === 'social-accounts' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs font-medium">
              🔒 <strong>Security Guarantee:</strong> Access tokens, refresh tokens, and API secrets are strictly hidden from this monitoring dashboard.
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Platform</th>
                    <th className="p-4">Account Name</th>
                    <th className="p-4">Connection Status</th>
                    <th className="p-4 text-right">Connected Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {socialAccountsList.map((acc) => (
                    <tr key={acc._id} className="hover:bg-slate-50/60 transition-all">
                      <td className="p-4 font-bold text-slate-900">{acc.user?.name || acc.user?.email || 'User'}</td>
                      <td className="p-4 font-semibold text-indigo-600">{acc.platform}</td>
                      <td className="p-4 text-slate-700 font-medium">{acc.accountName || `${acc.platform} Account`}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          acc.connected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {acc.connected ? 'Connected' : 'Disconnected'}
                        </span>
                      </td>
                      <td className="p-4 text-right text-slate-500">{new Date(acc.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. ACTIVITY LOGS SECTION */}
        {activeSection === 'activity-logs' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">Action</th>
                    <th className="p-4">Admin Email</th>
                    <th className="p-4">Target</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activityLogsList.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/60 transition-all">
                      <td className="p-4 font-bold text-slate-900">{log.action}</td>
                      <td className="p-4 text-slate-600">{log.adminEmail}</td>
                      <td className="p-4 text-slate-600 font-medium">{log.target}</td>
                      <td className="p-4 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {log.status || 'Success'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* CONFIRMATION DIALOG MODAL FOR DEACTIVATING USER */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Confirm User {confirmDialog.targetStatus ? 'Activation' : 'Deactivation'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to {confirmDialog.targetStatus ? 'activate' : 'deactivate'} user <strong>{confirmDialog.user.name}</strong> ({confirmDialog.user.email})?
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleToggleUserStatus}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow-md ${
                  confirmDialog.targetStatus ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                Yes, Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER DETAILS MODAL */}
      {selectedUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">User Profile Details</h3>
              <button onClick={() => setSelectedUserModal(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400">Full Name</p>
                <p className="font-bold text-slate-900 text-sm">{selectedUserModal.user?.name}</p>
              </div>
              <div>
                <p className="text-slate-400">Email Address</p>
                <p className="font-semibold text-slate-800">{selectedUserModal.user?.email}</p>
              </div>
              <div>
                <p className="text-slate-400">Role & Status</p>
                <p className="font-semibold text-slate-800 capitalize">{selectedUserModal.user?.role} • {selectedUserModal.user?.isActive !== false ? 'Active' : 'Inactive'}</p>
              </div>
              <div>
                <p className="text-slate-400">Total Posts Created</p>
                <p className="font-bold text-indigo-600">{selectedUserModal.postsCount || 0} Posts</p>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedUserModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POST DETAILS MODAL */}
      {selectedPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Post Details</h3>
              <button onClick={() => setSelectedPostModal(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400">Author</p>
                <p className="font-bold text-slate-900">{selectedPostModal.user?.name} ({selectedPostModal.user?.email})</p>
              </div>
              <div>
                <p className="text-slate-400">Platform & Status</p>
                <p className="font-semibold text-indigo-600">{selectedPostModal.platform} • {selectedPostModal.status}</p>
              </div>
              <div>
                <p className="text-slate-400">Caption Content</p>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed font-sans mt-1">
                  {selectedPostModal.caption}
                </p>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedPostModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
