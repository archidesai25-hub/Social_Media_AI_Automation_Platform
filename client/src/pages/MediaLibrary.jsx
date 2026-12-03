import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FolderOpen, Upload, Trash2, Check, Image as ImageIcon, ExternalLink } from 'lucide-react';
import Toast from '../components/Toast';

const MediaLibrary = () => {
  const [mediaItems, setMediaItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const res = await api.get('/media');
      if (res.data.success) {
        setMediaItems(res.data.data);
      }
    } catch (err) {
      console.error('Error loading media:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToast({ type: 'error', message: 'Only image files are allowed' });
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res = await api.post('/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setToast({ type: 'success', message: 'Image uploaded successfully!' });
        fetchMedia();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (id) => {
    if (!window.confirm('Delete this image from Media Library?')) return;
    try {
      const res = await api.delete(`/media/${id}`);
      if (res.data.success) {
        setToast({ type: 'success', message: 'Image deleted' });
        fetchMedia();
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete image' });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Media Library <FolderOpen className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-xs text-slate-400">Upload and manage image assets for your social media posts.</p>
        </div>

        {/* File Upload Button */}
        <label className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer transition-all">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading Image...' : 'Upload Image'}
          <input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploading} className="hidden" />
        </label>
      </div>

      {/* Upload Drag & Drop Dropzone */}
      <div className="p-8 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-center space-y-3 hover:border-indigo-500/50 transition-colors">
        <ImageIcon className="w-10 h-10 text-indigo-500 mx-auto" />
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Drag and drop image files or click Upload</p>
          <p className="text-[11px] text-slate-400">Supports JPG, PNG, GIF, WEBP up to 5MB</p>
        </div>
      </div>

      {/* Media Grid */}
      {mediaItems.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          No media files uploaded yet. Click Upload Image above to get started.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {mediaItems.map((m) => (
            <div
              key={m._id}
              className="group relative rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 hover:border-indigo-500/40 transition-all"
            >
              <div className="h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img src={m.url} alt={m.filename} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>

              <div className="p-3 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate pr-2">{m.filename}</p>
                <button
                  onClick={() => handleDeleteMedia(m._id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaLibrary;
