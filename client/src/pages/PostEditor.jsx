import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  X,
  Save,
  Clock,
  Send,
  Image as ImageIcon,
  Sparkles,
  Calendar,
  Eye,
  Hash,
  Wand2,
  RefreshCw,
  Sliders,
  CheckCircle2,
  FileEdit,
  FolderOpen,
  Upload
} from 'lucide-react';
import Toast from '../components/Toast';

const PostEditorModal = ({ post, isOpen, onClose, onPostSaved, initialMode = 'manual', initialDate = '' }) => {
  // Mode selection: 'manual' vs 'ai'
  const [createMode, setCreateMode] = useState(initialMode);

  // Post Data state
  const [platform, setPlatform] = useState('Instagram');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [cta, setCta] = useState('');
  const [image, setImage] = useState('');
  const [contentType, setContentType] = useState('Educational');

  // Scheduling & Upload options: 'scheduled' | 'publish_now' | 'draft'
  const [uploadMode, setUploadMode] = useState('scheduled');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('12:00');

  // AI Prompt State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('Professional');
  const [aiTopic, setAiTopic] = useState('');
  const [aiTargetAudience, setAiTargetAudience] = useState('');
  const [aiKeywords, setAiKeywords] = useState('');
  const [aiCta, setAiCta] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showAdvancedAI, setShowAdvancedAI] = useState(false);

  // Media picker & Toast state
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const platforms = ['Instagram', 'LinkedIn', 'X', 'Facebook'];
  const contentTypes = ['Educational', 'Promotional', 'Inspirational', 'Product Promotion', 'Tips', 'Announcement', 'Storytelling'];
  const tones = ['Professional', 'Friendly', 'Casual', 'Inspirational', 'Funny'];

  const promptSuggestions = [
    { label: '🚀 Product Launch', text: 'Write an exciting launch post for our new feature with a strong call to action.' },
    { label: '💡 5 Tips Guide', text: 'Share 5 actionable productivity tips for founders in a friendly tone.' },
    { label: '🔥 Promo Offer', text: 'Create a promotional post announcing a limited 20% discount offer with hashtags.' },
    { label: '📢 Company News', text: 'Write a professional announcement post celebrating our milestone achievement.' }
  ];

  // Direct File Upload from disk handler
  const handleDirectFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToast({ type: 'error', message: 'Please select a valid image file (JPG, PNG, WEBP, GIF)' });
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setImageUploading(true);
    try {
      const res = await api.post('/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data && res.data.success) {
        setImage(res.data.data.url);
        setToast({ type: 'success', message: '✨ Image uploaded & attached successfully!' });
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to upload image' });
    } finally {
      setImageUploading(false);
    }
  };

  // Initialize form state when modal opens or post changes
  useEffect(() => {
    if (post) {
      setPlatform(post.platform || 'Instagram');
      setTitle(post.title || '');
      setCaption(post.caption || '');
      setHashtags(post.hashtags ? post.hashtags.join(', ') : '');
      setCta(post.cta || '');
      setImage(post.image || '');
      setContentType(post.contentType || 'Educational');

      if (post.status === 'Published') {
        setUploadMode('publish_now');
      } else if (post.status === 'Draft') {
        setUploadMode('draft');
      } else {
        setUploadMode('scheduled');
      }

      if (post.scheduledAt) {
        const d = new Date(post.scheduledAt);
        setScheduledDate(d.toISOString().split('T')[0]);
        setScheduledTime(d.toTimeString().split(' ')[0].substring(0, 5));
      } else {
        setDefaultScheduleDate();
      }
    } else {
      // Reset for new post
      setCreateMode(initialMode);
      setPlatform('Instagram');
      setTitle('');
      setCaption('');
      setHashtags('');
      setCta('');
      setImage('');
      setContentType('Educational');
      setAiPrompt('');
      setAiTopic('');
      setAiTargetAudience('');
      setAiKeywords('');
      setAiCta('');
      setShowAdvancedAI(false);
      setUploadMode('scheduled');

      if (initialDate) {
        setScheduledDate(initialDate);
      } else {
        setDefaultScheduleDate();
      }
    }
  }, [post, isOpen, initialMode, initialDate]);

  const setDefaultScheduleDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setScheduledDate(tomorrow.toISOString().split('T')[0]);
    setScheduledTime('12:00');
  };

  useEffect(() => {
    if (showMediaPicker) {
      api.get('/media').then((res) => {
        if (res.data.success) setMediaList(res.data.data);
      }).catch(() => {});
    }
  }, [showMediaPicker]);

  if (!isOpen) return null;

  // AI Content Generator Handler (Prompt based like ChatGPT)
  const handleGenerateAI = async (e) => {
    if (e) e.preventDefault();
    const finalPrompt = aiPrompt.trim() || aiTopic.trim();
    if (!finalPrompt) {
      setToast({ type: 'error', message: 'Please enter a prompt describing your post idea' });
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.post('/ai/generate-content', {
        prompt: finalPrompt,
        platform,
        contentType,
        tone: aiTone,
        topic: finalPrompt,
        targetAudience: aiTargetAudience,
        keywords: aiKeywords,
        cta: aiCta
      });

      if (res.data.success) {
        const data = res.data.data;
        setTitle(data.title || `${aiTone} post: ${finalPrompt.substring(0, 30)}`);
        setCaption(data.caption || '');
        setHashtags(data.hashtags ? data.hashtags.join(', ') : '');
        if (data.cta) setCta(data.cta);
        setToast({ type: 'success', message: '✨ ChatGPT Post Ready! Check and edit in preview below.' });
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to generate AI post content' });
    } finally {
      setAiLoading(false);
    }
  };

  // AI Refine Handler (Shorter / Longer)
  const handleRefineAI = async (action) => {
    if (!caption.trim()) {
      setToast({ type: 'error', message: 'Caption is empty. Generate content first.' });
      return;
    }

    setAiLoading(true);
    try {
      const res = await api.post('/ai/improve-content', {
        caption,
        action
      });

      if (res.data.success) {
        setCaption(res.data.data.caption);
        if (res.data.data.hashtags) {
          setHashtags(res.data.data.hashtags.join(', '));
        }
        setToast({ type: 'success', message: `Post refined: ${action}` });
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to refine post content' });
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Handler: Save Draft, Schedule, or Publish Now
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!caption || !caption.trim()) {
      setToast({ type: 'error', message: 'Post caption is required' });
      return;
    }

    let targetStatus = 'Draft';
    let scheduledAt = null;

    if (uploadMode === 'scheduled') {
      if (!scheduledDate) {
        setToast({ type: 'error', message: 'Please select a scheduled upload date' });
        return;
      }
      targetStatus = 'Scheduled';
      const timeStr = scheduledTime || '12:00';
      scheduledAt = new Date(`${scheduledDate}T${timeStr}:00`);
      if (isNaN(scheduledAt.getTime())) {
        setToast({ type: 'error', message: 'Please enter a valid scheduled date and time' });
        return;
      }
    } else if (uploadMode === 'publish_now') {
      targetStatus = 'Draft'; // Will publish right after saving
    }

    setLoading(true);
    try {
      const payload = {
        platform,
        title: title || `${contentType} Post`,
        caption: caption.trim(),
        hashtags: hashtags ? hashtags.split(',').map((h) => h.trim()).filter(Boolean) : [],
        cta,
        image,
        contentType,
        status: targetStatus,
        scheduledAt
      };

      let res;
      if (post && post._id) {
        res = await api.put(`/posts/${post._id}`, payload);
      } else {
        res = await api.post('/posts', payload);
      }

      if (res.data && res.data.success) {
        const savedPost = res.data.data;

        // If Publish Now chosen, trigger immediate publishing
        if (uploadMode === 'publish_now') {
          try {
            const pubRes = await api.post(`/posts/${savedPost._id}/publish`);
            if (pubRes.data && pubRes.data.success) {
              setToast({ type: 'success', message: 'Post published successfully!' });
            } else {
              setToast({ type: 'warning', message: `Post saved but publish failed: ${pubRes.data?.message || 'Platform error'}` });
            }
          } catch (pubErr) {
            setToast({ type: 'error', message: pubErr.response?.data?.message || pubErr.message || 'Publishing failed' });
          }
        } else {
          setToast({
            type: 'success',
            message: targetStatus === 'Scheduled' ? `Post scheduled for ${scheduledDate} at ${scheduledTime || '12:00'}!` : 'Draft saved successfully!'
          });
        }

        if (onPostSaved) onPostSaved();
        setTimeout(() => onClose(), 800);
      } else {
        setToast({ type: 'error', message: res.data?.message || 'Failed to save post' });
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || err.message || 'Failed to save post' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <h2 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
              {post?._id ? 'Edit Social Post' : 'Create New Social Post'}
            </h2>
            <p className="text-xs text-slate-400">Write your social post & set upload schedule.</p>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Form & Preview Area */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-y-auto flex-1">
          {/* Left Form Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Target Platform Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Target Social Platform</label>
              <div className="grid grid-cols-4 gap-2">
                {platforms.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                      platform === p
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Post Content Details Form */}
            <div className="space-y-4">
              {/* Title / Internal Headline */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Post Title / Internal Headline</label>
                <input
                  type="text"
                  placeholder="Short descriptive title or internal campaign name"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Caption Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Post Caption <span className="text-rose-500">*</span>
                  </label>
                </div>
                <textarea
                  rows={5}
                  required
                  placeholder="Write your post caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Hashtags & CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Hashtags (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="#marketing, #ai, #tech"
                    value={hashtags}
                    onChange={(e) => setHashtags(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Call to Action (CTA)</label>
                  <input
                    type="text"
                    placeholder="e.g. Visit link in bio! 👇"
                    value={cta}
                    onChange={(e) => setCta(e.target.value)}
                    className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Media Image Attachment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Attached Media / Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Paste image link (HTTPS) or upload image file..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="flex-1 p-2.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 outline-none"
                  />

                  {/* Upload Image File button */}
                  <label className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    {imageUploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" onChange={handleDirectFileUpload} disabled={imageUploading} className="hidden" />
                  </label>

                  {/* Media Library Button */}
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker(!showMediaPicker)}
                    className="px-3 py-2 bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 text-xs font-bold rounded-xl border border-indigo-500/20 flex items-center gap-1.5 shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" /> Library
                  </button>
                </div>

                {showMediaPicker && (
                  <div className="mt-3 p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl max-h-36 overflow-y-auto grid grid-cols-4 gap-2">
                    {mediaList.length === 0 ? (
                      <p className="col-span-4 text-center text-xs text-slate-400 py-4">No media uploaded in library yet.</p>
                    ) : (
                      mediaList.map((m) => (
                        <img
                          key={m._id}
                          src={m.url}
                          alt={m.filename}
                          onClick={() => {
                            setImage(m.url);
                            setShowMediaPicker(false);
                          }}
                          className={`w-full h-16 object-cover rounded-lg cursor-pointer border-2 hover:border-indigo-500 ${
                            image === m.url ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-transparent'
                          }`}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Upload Scheduling Section */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <label className="block text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" /> Publishing & Upload Schedule
                </label>

                {/* Upload Mode Cards */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadMode('scheduled')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      uploadMode === 'scheduled'
                        ? 'bg-sky-500/10 border-sky-500/50 text-sky-600 dark:text-sky-400 ring-2 ring-sky-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Calendar className="w-4 h-4 mb-1" />
                    <div>
                      <p className="text-xs font-bold">Schedule Later</p>
                      <p className="text-[10px] opacity-75">Upload at chosen time</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadMode('publish_now')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      uploadMode === 'publish_now'
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Send className="w-4 h-4 mb-1" />
                    <div>
                      <p className="text-xs font-bold">Publish Now</p>
                      <p className="text-[10px] opacity-75">Upload immediately</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadMode('draft')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      uploadMode === 'draft'
                        ? 'bg-amber-500/10 border-amber-500/50 text-amber-600 dark:text-amber-400 ring-2 ring-amber-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Save className="w-4 h-4 mb-1" />
                    <div>
                      <p className="text-xs font-bold">Save as Draft</p>
                      <p className="text-[10px] opacity-75">Upload manually later</p>
                    </div>
                  </button>
                </div>

                {/* Date & Time Picker (When Schedule Later Selected) */}
                {uploadMode === 'scheduled' && (
                  <div className="p-3.5 rounded-2xl bg-sky-500/5 border border-sky-500/20 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Upload Date</label>
                        <input
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          className="w-full p-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Upload Time</label>
                        <input
                          type="time"
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                          className="w-full p-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 outline-none"
                        />
                      </div>
                    </div>
                    {scheduledDate && (
                      <p className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Will automatically publish on {new Date(`${scheduledDate}T${scheduledTime}:00`).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Live Social Card Preview Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <Eye className="w-4 h-4 text-indigo-500" /> Live {platform} Mockup Preview
            </div>

            {/* Social Card Mockup Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3.5 shadow-inner sticky top-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                    A
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">Alex Morgan</p>
                    <p className="text-[10px] text-slate-400">Posting to {platform}</p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  uploadMode === 'scheduled' ? 'bg-sky-500/10 text-sky-500 border-sky-500/20' :
                  uploadMode === 'publish_now' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                  'bg-amber-500/10 text-amber-500 border-amber-500/20'
                }`}>
                  {uploadMode === 'scheduled' ? 'Scheduled' : uploadMode === 'publish_now' ? 'Instant Upload' : 'Draft'}
                </span>
              </div>

              {title && (
                <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
              )}

              <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed min-h-[60px]">
                {caption || 'Your post caption text will live update here as you type or generate with AI...'}
              </p>

              {image && (
                <div className="rounded-xl overflow-hidden max-h-52 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <img src={image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              {hashtags && (
                <p className="text-xs text-indigo-500 font-medium">
                  {hashtags.split(',').map((h) => (h.trim().startsWith('#') ? h.trim() : `#${h.trim()}`)).join(' ')}
                </p>
              )}

              {cta && (
                <div className="p-2 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold">
                  👉 {cta}
                </div>
              )}

              {uploadMode === 'scheduled' && scheduledDate && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span>Scheduled Upload:</span>
                  <span className="text-sky-500 font-bold">{scheduledDate} @ {scheduledTime}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            {uploadMode === 'draft' && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-4 h-4" /> Save Draft
              </button>
            )}

            {uploadMode === 'publish_now' && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Create & Publish Now
              </button>
            )}

            {uploadMode === 'scheduled' && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Create & Schedule Post
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostEditorModal;

