import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  FileText,
  AlertCircle,
  Plus
} from 'lucide-react';
import PostEditorModal from './PostEditor';
import Toast from '../components/Toast';

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('month'); // 'month' or 'list'

  const [selectedPost, setSelectedPost] = useState(null);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchCalendarPosts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/posts');
      if (res.data.success) {
        setPosts(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching calendar posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarPosts();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calculate Month Grid Days
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    calendarDays.push(d);
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Published':
        return 'bg-emerald-500 text-white';
      case 'Scheduled':
        return 'bg-sky-500 text-white';
      case 'Draft':
        return 'bg-slate-500 text-white';
      case 'Failed':
        return 'bg-rose-500 text-white';
      default:
        return 'bg-slate-400 text-white';
    }
  };

  const getPostsForDay = (day) => {
    if (!day) return [];
    return posts.filter((p) => {
      const dateToCompare = p.scheduledAt || p.createdAt;
      const pDate = new Date(dateToCompare);
      return pDate.getFullYear() === year && pDate.getMonth() === month && pDate.getDate() === day;
    });
  };

  return (
    <div className="space-y-6 pb-10">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Content Calendar <CalendarIcon className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-xs text-slate-400">Manage scheduled and draft social media posts on a visual timeline.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'month' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Month View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              List View
            </button>
          </div>

          <button
            onClick={() => {
              setSelectedPost(null);
              setEditorOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>
      </div>

      {/* Calendar Controls & Legend */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {monthNames[month]} {year}
          </h2>
          <button onClick={nextMonth} className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Color Legend */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span> Draft</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span> Scheduled</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Published</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Failed</span>
        </div>
      </div>

      {/* Month View Grid */}
      {viewMode === 'month' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm overflow-x-auto">
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 py-2 border-b border-slate-100 dark:border-slate-800">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2">
            {calendarDays.map((day, idx) => {
              const dayPosts = getPostsForDay(day);
              const isToday =
                day &&
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (day) {
                      const padDay = String(day).padStart(2, '0');
                      const padMonth = String(month + 1).padStart(2, '0');
                      const dateStr = `${year}-${padMonth}-${padDay}`;
                      setSelectedPost(null);
                      setSelectedDateStr(dateStr);
                      setEditorOpen(true);
                    }
                  }}
                  className={`min-h-[110px] p-2 rounded-2xl border transition-all cursor-pointer hover:border-indigo-500/50 ${
                    day
                      ? isToday
                        ? 'bg-indigo-500/5 border-indigo-500/40'
                        : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/60'
                      : 'border-transparent opacity-0 cursor-default'
                  }`}
                >
                  {day && (
                    <>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                          {day}
                        </span>
                        {dayPosts.length > 0 ? (
                          <span className="text-[10px] text-slate-400">{dayPosts.length} post(s)</span>
                        ) : (
                          <span className="text-[10px] text-indigo-400 opacity-0 group-hover:opacity-100 font-bold">+ Schedule</span>
                        )}
                      </div>

                      <div className="space-y-1">
                        {dayPosts.map((p) => (
                          <button
                            key={p._id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPost(p);
                              setEditorOpen(true);
                            }}
                            className={`w-full text-left p-1.5 rounded-lg text-[10px] font-bold truncate block shadow-xs transition-transform hover:scale-102 ${getStatusColor(p.status)}`}
                          >
                            [{p.platform.substring(0, 2)}] {p.title || p.caption}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
          {posts.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">No scheduled or draft posts in calendar.</p>
          ) : (
            posts.map((p) => (
              <div
                key={p._id}
                onClick={() => {
                  setSelectedPost(p);
                  setEditorOpen(true);
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:border-indigo-500/40 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-500">{p.platform}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusColor(p.status)}`}>{p.status}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{p.title || p.caption}</p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  {p.scheduledAt ? new Date(p.scheduledAt).toLocaleString() : 'Draft'}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Editor Modal */}
      <PostEditorModal
        post={selectedPost}
        isOpen={editorOpen}
        initialDate={selectedDateStr}
        onClose={() => {
          setEditorOpen(false);
          setSelectedPost(null);
          setSelectedDateStr('');
        }}
        onPostSaved={fetchCalendarPosts}
      />
    </div>
  );
};

export default CalendarPage;
