import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles, Zap, Calendar, BarChart3, Share2, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';

const Landing = () => {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-20 py-8">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-amber-400" /> AI Social Media Automation MVP
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
          Supercharge Your Content Strategy with <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">AI Precision</span>
        </h1>

        <p className="text-lg text-slate-400 leading-relaxed">
          Generate high-converting captions, hashtags, and CTAs for Instagram, LinkedIn, X, and Facebook. Schedule posts, manage your media library, and analyze performance from one simple dashboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <NavLink
            to="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            Get Started Free <ArrowRight className="w-5 h-5" />
          </NavLink>

          <NavLink
            to="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold text-base flex items-center justify-center transition-all"
          >
            Sign In to Dashboard
          </NavLink>
        </div>

        <div className="pt-6 flex items-center justify-center gap-6 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> MERN Stack Powered</span>
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-indigo-400" /> Clean SaaS Architecture</span>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md hover:border-indigo-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">AI Content Studio</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Generate tailored post captions, relevant hashtags, and CTAs across multiple platforms, tones, and content angles in seconds.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md hover:border-indigo-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-6">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Smart Scheduling</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Plan your upcoming calendar with draft and scheduled post states. Automatic background publishing attempts via configured APIs.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-md hover:border-indigo-500/40 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-6">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Analytics & Insights</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Track likes, comments, shares, and engagement rates over time. Easily differentiate real analytics from demo data previews.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
