import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Sparkles } from 'lucide-react';
import Toast from '../components/Toast';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setToast({ type: 'error', message: 'Please enter both email and password' });
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      const targetPath = res.user?.role === 'admin' ? '/admin' : '/dashboard';
      setToast({
        type: 'success',
        message: `Login successful! Welcome ${res.user?.role === 'admin' ? 'Admin' : res.user?.name}...`
      });
      setTimeout(() => navigate(targetPath, { replace: true }), 600);
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Login failed. Please check your credentials.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUserDemoFill = () => {
    setEmail('demo@example.com');
    setPassword('password123');
  };

  const handleAdminDemoFill = () => {
    setEmail('admin@example.com');
    setPassword('adminpassword123');
  };

  return (
    <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
        <p className="text-xs text-slate-400">Sign in to manage your AI social media campaigns</p>
      </div>

      {/* Quick Demo Credentials Fill Buttons */}
      <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-2">
        <p className="text-xs font-semibold text-indigo-300">Quick Testing Sign-In:</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleUserDemoFill}
            className="py-1.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center justify-center gap-1"
          >
            👤 User Demo
          </button>
          <button
            type="button"
            onClick={handleAdminDemoFill}
            className="py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1"
          >
            🛡️ Admin Demo
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm bg-slate-950/60 text-white rounded-xl border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm bg-slate-950/60 text-white rounded-xl border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all mt-2"
        >
          {loading ? 'Authenticating...' : <><LogIn className="w-4 h-4" /> Sign In</>}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 pt-2">
        Don't have an account?{' '}
        <NavLink to="/register" className="text-indigo-400 font-semibold hover:underline">
          Create Account
        </NavLink>
      </p>
    </div>
  );
};

export default Login;
