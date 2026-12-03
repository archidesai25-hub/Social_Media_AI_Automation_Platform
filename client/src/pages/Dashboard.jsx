import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  FileText,
  Clock,
  CheckCircle2,
  Share2,
  Sparkles,
  Plus,
  ArrowUpRight,
  TrendingUp,
  MessageSquare,
  Heart,
  Calendar,
  AlertCircle,
  BarChart2,
  Check
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from 'recharts';
import { CardSkeleton } from '../components/SkeletonLoader';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [postsRes, accountsRes, analyticsRes] = await Promise.all([
          api.get('/posts'),
          api.get('/social-accounts'),
          api.get('/analytics')
        ]);

        if (postsRes.data.success) setPosts(postsRes.data.data);
        if (accountsRes.data.success) setAccounts(accountsRes.data.data);
        if (analyticsRes.data.success) setAnalytics(analyticsRes.data);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to fetch dashboard metrics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalPosts = posts.length;
  const draftPosts = posts.filter((p) => p.status === 'Draft').length;
  const scheduledPosts = posts.filter((p) => p.status === 'Scheduled').length;
  const publishedPosts = posts.filter((p) => p.status === 'Published').length;
  const connectedCount = accounts.filter((a) => a.connected).length;

  const recentPosts = posts.slice(0, 5);
  const upcomingPosts = posts.filter((p) => p.status === 'Scheduled').slice(0, 4);

  const postingActivityData = analytics?.data?.postingActivity || [];
  const totals = analytics?.data?.totals || {};

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  const getPlatformBadge = (platform) => {
    const map = {
      Instagram: 'badge-instagram',
      LinkedIn: 'badge-linkedin',
      X: 'badge-x',
      Facebook: 'badge-facebook'
    };
    return map[platform] || 'bg-slate-700 text-white';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Published':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Scheduled':
        return 'bg-sky-500/10 text-sky-500 border-sky-500/20';
      case 'Draft':
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
      case 'Failed':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400';
    }
  };

  // Custom Recharts Tooltip showing date & post activity
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl shadow-xl text-xs space-y-1">
          <p className="font-bold text-slate-200">{label}</p>
          <div className="flex items-center gap-1.5 font-bold">
            {data.posted ? (
              <span className="text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Posted ({data.postsCount} post{data.postsCount > 1 ? 's' : ''})
              </span>
            ) : (
              <span className="text-slate-400">❌ No Posts on this date</span>
            )}
          </div>
          {data.posted && (
            <p className="text-[10px] text-slate-400">
              Published: {data.publishedCount} | Scheduled: {data.scheduledCount} | Drafts: {data.draftCount}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/20 shadow-xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            Dashboard Overview <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Manage your AI social media strategy, scheduled posts, and posting activity history.
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <NavLink
            to="/posts?new=true&mode=manual"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> ✍️ New Post
          </NavLink>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Posts</span>
            <FileText className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{totalPosts}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Draft Posts</span>
            <FileText className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{draftPosts}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Scheduled</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{scheduledPosts}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Published</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{publishedPosts}</p>
        </div>

        <div className="col-span-2 sm:col-span-1 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Accounts</span>
            <Share2 className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">{connectedCount} <span className="text-xs font-normal text-slate-400">/ 4</span></p>
        </div>
      </div>

      {/* Main Charts & Recent Posts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Post Activity Timeline Chart */}
        <div className="lg:col-span-2 space-y-8">
          {/* Post Activity Timeline Chart Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-500" /> Posting Activity & Dates Posted
                </h3>
                <p className="text-xs text-slate-400">Visual breakdown of dates you created or published content over the last 14 days</p>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-[10px] font-bold">
                {totals.activePostingDays || 0} / 14 Active Days
              </span>
            </div>

            {/* Recharts Bar Chart mapping posting date activity */}
            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={postingActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="postsCount" radius={[8, 8, 0, 0]}>
                    {postingActivityData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.posted ? '#6366f1' : '#334155'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Dates Posted Summary Legend Bar */}
            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <div className="p-2">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Total Posts</p>
                <p className="text-sm font-black text-slate-800 dark:text-slate-200">{totals.totalPosts || 0}</p>
              </div>
              <div className="p-2">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Published</p>
                <p className="text-sm font-black text-emerald-500">{totals.publishedPosts || 0}</p>
              </div>
              <div className="p-2">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Scheduled</p>
                <p className="text-sm font-black text-sky-500">{totals.scheduledPosts || 0}</p>
              </div>
              <div className="p-2">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">Active Days</p>
                <p className="text-sm font-black text-indigo-500">{totals.activePostingDays || 0} / 14</p>
              </div>
            </div>
          </div>

          {/* Recent Posts Table Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Recent Posts</h3>
                <p className="text-xs text-slate-400">Latest social media content updates</p>
              </div>
              <NavLink to="/posts" className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>

            {recentPosts.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-400">No posts generated yet.</p>
                <NavLink
                  to="/ai-studio"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Create with AI
                </NavLink>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="pb-3">Platform</th>
                      <th className="pb-3">Caption Preview</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {recentPosts.map((post) => (
                      <tr key={post._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 pr-3">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${getPlatformBadge(post.platform)}`}>
                            {post.platform}
                          </span>
                        </td>
                        <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200 max-w-xs truncate">
                          {post.title ? <span className="font-bold block text-slate-900 dark:text-white truncate">{post.title}</span> : null}
                          {post.caption}
                        </td>
                        <td className="py-3 pr-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(post.status)}`}>
                            {post.status}
                          </span>
                        </td>
                        <td className="py-3 text-right text-slate-400">
                          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Posts & Quick Actions */}
        <div className="space-y-8">
          {/* Upcoming Posts Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-500" /> Upcoming Posts
                </h3>
                <p className="text-xs text-slate-400">Scheduled for automatic publishing</p>
              </div>
              <NavLink to="/calendar" className="text-xs font-bold text-indigo-500 hover:underline">
                Calendar
              </NavLink>
            </div>

            {upcomingPosts.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2">
                <Clock className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">No scheduled posts</p>
                <p className="text-[11px] text-slate-400">Schedule posts to automate your publishing timeline.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingPosts.map((up) => (
                  <div
                    key={up._id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2 hover:border-indigo-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPlatformBadge(up.platform)}`}>
                        {up.platform}
                      </span>
                      <span className="text-[10px] text-sky-500 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {up.scheduledAt ? new Date(up.scheduledAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium line-clamp-2">{up.caption}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick AI Prompt Assistant Box */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-xl space-y-4">
            <Sparkles className="w-8 h-8 text-amber-300" />
            <div>
              <h3 className="font-bold text-lg leading-tight">Need Content Ideas?</h3>
              <p className="text-xs text-indigo-100 mt-1 leading-relaxed">
                Launch the ChatGPT Post Creator to generate instant captions, hashtags, and schedule posts.
              </p>
            </div>
            <button
              onClick={() => navigate('/posts?new=true&mode=ai')}
              className="w-full py-3 rounded-xl bg-white text-indigo-700 hover:bg-slate-100 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              Open AI Post Creator <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
