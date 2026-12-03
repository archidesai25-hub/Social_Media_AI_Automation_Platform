

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit,
  Clock,
  CheckCircle2,
  Grid,
  List,
  Sparkles,
  AlertCircle,
  Send,
  Loader2
} from 'lucide-react';
import PostEditorModal from './PostEditor';
import Toast from '../components/Toast';
import { TableSkeleton } from '../components/SkeletonLoader';

const Posts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const isAutoNew = searchParams.get('new') === 'true';
  const autoMode = searchParams.get('mode') || 'manual';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [platform, setPlatform] = useState('All');
  const [status, setStatus] = useState('All');
  const [contentType, setContentType] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // grid or table

  const [editorOpen, setEditorOpen] = useState(isAutoNew);
  const [editingPost, setEditingPost] = useState(null);
  const [initialEditorMode, setInitialEditorMode] = useState(autoMode);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (isAutoNew) {
      setEditingPost(null);
      setInitialEditorMode(autoMode);
      setEditorOpen(true);
    }
  }, [isAutoNew, autoMode]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (platform !== 'All') params.platform = platform;
      if (status !== 'All') params.status = status;
      if (contentType !== 'All') params.contentType = contentType;
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/posts', { params });
      if (res.data.success) {
        setPosts(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [platform, status, contentType, search]);

  const [publishingId, setPublishingId] = useState(null);

  const handleDeletePost = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      const res = await api.delete(`/posts/${id}`);
      if (res.data.success) {
        setToast({ type: 'success', message: 'Post deleted successfully' });
        fetchPosts();
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete post' });
    }
  };

  const handlePublishNow = async (id) => {
    setPublishingId(id);
    try {
      const res = await api.post(`/posts/${id}/publish`);
      if (res.data.success) {
        setToast({ type: 'success', message: res.data.message || 'Post published successfully!' });
      } else {
        setToast({ type: 'error', message: res.data.message || 'Publishing failed' });
      }
      fetchPosts();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Publishing error' });
      fetchPosts();
    } finally {
      setPublishingId(null);
    }
  };

  const openCreateModal = (mode = 'manual') => {
    setEditingPost(null);
    setInitialEditorMode(mode);
    setEditorOpen(true);
  };

  const getPlatformBadge = (plat) => {
    const map = {
      Instagram: 'badge-instagram',
      LinkedIn: 'badge-linkedin',
      X: 'badge-x',
      Facebook: 'badge-facebook'
    };
    return map[plat] || 'bg-slate-700 text-white';
  };

  const getStatusBadge = (st) => {
    switch (st) {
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

  return (
    <div className="space-y-6 pb-10">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            My Posts Library <FileText className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-xs text-slate-400">View, edit, and organize all your social media content.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openCreateModal('manual')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> ✍️ Create Post
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search captions or titles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Platform Filter */}
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="py-2 px-3 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none"
          >
            <option value="All">All Platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="X">X (Twitter)</option>
            <option value="Facebook">Facebook</option>
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="py-2 px-3 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Published">Published</option>
            <option value="Failed">Failed</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 justify-end">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg border ${viewMode === 'grid' ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' : 'text-slate-400 border-slate-200 dark:border-slate-800'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg border ${viewMode === 'table' ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' : 'text-slate-400 border-slate-200 dark:border-slate-800'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Posts List Body */}
      {loading ? (
        <TableSkeleton />
      ) : posts.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200">No Posts Found</h3>
          <p className="text-xs text-slate-400">Try adjusting your filters or generate a post with AI.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post._id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${getPlatformBadge(post.platform)}`}>
                    {post.platform}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(post.status)}`}>
                    {post.status}
                  </span>
                </div>

                {post.title && <h3 className="font-bold text-sm text-slate-900 dark:text-white">{post.title}</h3>}

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">{post.caption}</p>

                {post.image && (
                  <div className="h-36 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                    <img src={post.image} alt="Media" className="w-full h-full object-cover" />
                  </div>
                )}

                {post.status === 'Failed' && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[11px] font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{post.publishLog || `Publishing failed: No connected ${post.platform} account found or API credentials not configured.`}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {post.scheduledAt ? `Sched: ${new Date(post.scheduledAt).toLocaleDateString()}` : `Created: ${new Date(post.createdAt).toLocaleDateString()}`}
                </span>

                <div className="flex items-center gap-1">
                  {post.status !== 'Published' && (
                    <button
                      onClick={() => handlePublishNow(post._id)}
                      disabled={publishingId === post._id}
                      title="Publish Now"
                      className="px-2.5 py-1 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 text-indigo-600 hover:text-white text-[10px] font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                    >
                      {publishingId === post._id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Send className="w-3 h-3" />
                      )}
                      <span>{post.status === 'Failed' ? 'Retry' : 'Publish'}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setEditingPost(post);
                      setEditorOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePost(post._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="pb-3">Platform</th>
                <th className="pb-3">Caption</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {posts.map((post) => (
                <tr key={post._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${getPlatformBadge(post.platform)}`}>
                      {post.platform}
                    </span>
                  </td>
                  <td className="py-3 font-medium text-slate-800 dark:text-slate-200 max-w-sm truncate">
                    {post.title ? <span className="font-bold block text-slate-900 dark:text-white truncate">{post.title}</span> : null}
                    {post.caption}
                  </td>
                  <td className="py-3 text-slate-500">{post.contentType}</td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(post.status)}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {post.status !== 'Published' && (
                        <button
                          onClick={() => handlePublishNow(post._id)}
                          disabled={publishingId === post._id}
                          title="Publish Now"
                          className="px-2.5 py-1 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 text-indigo-600 hover:text-white text-[10px] font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                        >
                          {publishingId === post._id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                          <span>{post.status === 'Failed' ? 'Retry' : 'Publish'}</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingPost(post);
                          setEditorOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-indigo-500"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Editor Modal */}
      <PostEditorModal
        post={editingPost}
        isOpen={editorOpen}
        initialMode={initialEditorMode}
        onClose={() => {
          setEditorOpen(false);
          setEditingPost(null);
        }}
        onPostSaved={fetchPosts}
      />
    </div>
  );
};

export default Posts;
