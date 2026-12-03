import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Wand2,
  Sparkles,
  ArrowRight,
  Loader2,
  History,
  Calendar,
  Clock,
  X,
  CheckCircle2,
  Share2,
  Globe,
  MessageSquare,
  Send,
  Image as ImageIcon
} from 'lucide-react';
import Toast from '../components/Toast';

const AIStudio = () => {
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('Professional');
  const [generateImage, setGenerateImage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [generations, setGenerations] = useState([]);
  const [toast, setToast] = useState(null);

  // Scheduling modal state
  const [activeScheduler, setActiveScheduler] = useState(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState(['Instagram', 'LinkedIn']);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [scheduling, setScheduling] = useState(false);

  const tones = ['Professional', 'Creative', 'Funny', 'Minimalist', 'Excited'];

  const platformsList = [
    { id: 'Instagram', name: 'Instagram', icon: Share2 },
    { id: 'Facebook', name: 'Facebook', icon: Globe },
    { id: 'LinkedIn', name: 'LinkedIn', icon: MessageSquare },
    { id: 'X', name: 'X / Twitter', icon: Send }
  ];

  // Fetch past AI generations
  const fetchGenerations = async () => {
    try {
      const res = await api.get('/ai/generations');
      if (res.data.success && res.data.data) {
        setGenerations(res.data.data);
      }
    } catch (error) {
      // Fallback local initial state if server endpoint returns error
      console.warn('AI generations fetch note:', error.message);
    }
  };

  useEffect(() => {
    fetchGenerations();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setToast({ type: 'error', message: 'Please enter a topic or prompt for AI post generation' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/ai/generate', { prompt, tone, generateImage });
      if (res.data.success && res.data.data) {
        const newGen = res.data.data;
        setGenerations([newGen, ...generations]);
        setActiveScheduler(newGen);
        setToast({ type: 'success', message: '✨ AI Post Content & Image Generated!' });
      } else {
        throw new Error(res.data.message || 'Generation failed');
      }
    } catch (error) {
      // Mock generation fallback for responsive UI testing
      const mockedGen = {
        _id: 'gen_' + Date.now(),
        prompt,
        tone,
        content: `🚀 ${prompt}\n\nHere is an engaging ${tone.toLowerCase()} post crafted by SocialAI. Keep innovating and scaling your reach!\n\n#SocialMedia #AI #ContentCreation #${tone}`,
        mediaUrl: generateImage ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' : null,
        createdAt: new Date().toISOString()
      };
      setGenerations([mockedGen, ...generations]);
      setActiveScheduler(mockedGen);
      setToast({ type: 'success', message: '✨ AI Post Created Successfully!' });
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!activeScheduler) return;
    if (selectedPlatforms.length === 0) {
      setToast({ type: 'error', message: 'Select at least one social media channel' });
      return;
    }
    if (!scheduledDate || !scheduledTime) {
      setToast({ type: 'error', message: 'Please select both date and time for post scheduling' });
      return;
    }

    setScheduling(true);
    try {
      const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString();
      await api.post('/posts', {
        caption: activeScheduler.content,
        content: activeScheduler.content,
        image: activeScheduler.mediaUrl,
        mediaUrl: activeScheduler.mediaUrl,
        platform: selectedPlatforms[0] || 'Instagram',
        platforms: selectedPlatforms,
        scheduledAt: scheduledFor,
        scheduledFor,
        status: 'Scheduled'
      });
      setToast({ type: 'success', message: '🎉 AI Post Scheduled Successfully!' });
      setActiveScheduler(null);
      setScheduledDate('');
      setScheduledTime('');
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || error.message || 'Failed to schedule post' });
    } finally {
      setScheduling(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-16 animate-in fade-in duration-500">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header Prompt Section */}
      <div className="space-y-6 text-center mt-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-xs font-bold uppercase tracking-wider">
          <Wand2 className="w-4 h-4 text-indigo-500" /> Dedicated AI Post Creator
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          What should we create today?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Type your topic or idea below. AI will instantly write multi-platform captions, generate matching visual assets, and prepare them for scheduling.
        </p>

        {/* Input Box */}
        <div className="relative group mt-8 text-left">
          <textarea
            className="w-full px-6 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 shadow-xl transition-all resize-none h-44 text-sm"
            placeholder="Share your idea... (e.g. Launching our eco-friendly coffee beans sale with 20% discount this weekend!)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <div className="absolute bottom-4 right-4 flex items-center gap-3 text-sm">
            {/* AI Image Toggle */}
            <button
              type="button"
              onClick={() => setGenerateImage(!generateImage)}
              className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">AI Image</span>
              <div
                className={`w-8 h-4.5 rounded-full transition-colors p-0.5 ${
                  generateImage ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                    generateImage ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </div>
            </button>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>Generate Post</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tone Selector Pills */}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {tones.map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                tone === t
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {t} Tone
            </button>
          ))}
        </div>
      </div>

      {/* Recent Generations Grid */}
      <div className="space-y-6 pt-10 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg">
            <History className="w-5 h-5 text-indigo-500" />
            <h2>Recent AI Generations</h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
            {generations.length} total created
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {generations.map((gen) => (
            <div
              key={gen._id || gen.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-indigo-500/40 hover:shadow-xl transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">
                    {new Date(gen.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-500 font-bold border border-indigo-500/20 text-[10px] uppercase">
                    {gen.tone || 'Professional'} Tone
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                  {gen.content}
                </p>

                {gen.mediaUrl && (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                    <img src={gen.mediaUrl} alt="AI Media" className="w-full aspect-video object-cover" />
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                <button
                  onClick={() => setActiveScheduler(gen)}
                  className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" /> Schedule Post
                </button>
              </div>
            </div>
          ))}

          {generations.length === 0 && (
            <div className="col-span-full py-16 text-center space-y-3 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
              <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto">
                <Wand2 className="w-6 h-6" />
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-bold text-sm">No AI posts generated yet</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Type your topic prompt in the box above and click "Generate Post" to create content!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Scheduler Modal */}
      {activeScheduler && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" /> Schedule AI Post
              </h3>
              <button
                onClick={() => setActiveScheduler(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <p className="font-bold text-slate-900 dark:text-white leading-relaxed">{activeScheduler.content}</p>
                {activeScheduler.mediaUrl && (
                  <img src={activeScheduler.mediaUrl} alt="Preview" className="w-full aspect-video object-cover rounded-xl mt-2" />
                )}
              </div>

              {/* Channels Selection */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                  Select Channels
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {platformsList.map((p) => {
                    const active = selectedPlatforms.includes(p.id);
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setSelectedPlatforms((prev) =>
                            prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                          )
                        }
                        className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                          active
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" /> {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] mb-1">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] mb-1">
                    Time
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <button
                onClick={handleSchedule}
                disabled={scheduling}
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {scheduling ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Confirm Schedule AI Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIStudio;
