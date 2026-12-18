import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import logoCampure from '../assets/logo-campure.png';
// import bgLogin from '../assets/bg-login.jpg'; // បើមាន file នេះក្នុង src/assets សូម uncomment

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const fontCss = `
.campure-login {
  --font-latin: 'Plus Jakarta Sans';
  --font-khmer: 'Kantumruy Pro';
  font-family: var(--font-latin), var(--font-khmer), 'Noto Sans Khmer', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.campure-login input,
.campure-login button { font-family: inherit; }

.campure-login input:-webkit-autofill,
.campure-login input:-webkit-autofill:hover,
.campure-login input:-webkit-autofill:focus {
  -webkit-text-fill-color: #fff;
  caret-color: #fff;
  -webkit-box-shadow: 0 0 0 1000px rgba(30, 41, 59, 0.9) inset;
  border-radius: 1rem;
  transition: background-color 9999s ease-in-out 0s;
}

@keyframes campure-bg-zoom {
  from { transform: scale(1); }
  to   { transform: scale(1.08); }
}
.campure-bg { animation: campure-bg-zoom 22s ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) { .campure-bg { animation: none; } }
`;

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [logoError, setLogoError] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (data.token) sessionStorage.setItem('token', data.token);
        if (data.user) sessionStorage.setItem('user', JSON.stringify(data.user));
        onLogin?.(data.user);
      } else {
        setErrorMsg(data.message || 'ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!');
      }
    } catch (error) {
      setErrorMsg('មិនអាចតភ្ជាប់ទៅកាន់ Server បានទេ! សូមពិនិត្យមើល backend របស់អ្នក។');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="campure-login min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 relative overflow-hidden">
      <style>{fontCss}</style>

      {/* Background image (បើមាន bg-login.jpg ក្នុង public/ ប្រើ '/bg-login.jpg') */}
      <div
        className="campure-bg absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none opacity-50"
        style={{ backgroundImage: `url('/bg-login.jpg')` }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-slate-950/70 pointer-events-none"></div>

      {/* Background Decorative Glow Effects */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card Container */}
      <div className="relative w-full max-w-md bg-slate-900/45 backdrop-blur-2xl border border-white/20 p-8 sm:p-10 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.5)] text-white">

        {/* Brand / Logo Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white p-2.5 rounded-2xl shadow-xl shadow-black/30 mb-4 border border-white/40 transform hover:scale-105 transition-transform duration-300">
            {!logoError ? (
              <img
                src={logoCampure}
                alt="Campure Logo"
                className="w-full h-full object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="flex w-full h-full items-center justify-center font-bold text-xs text-blue-900">
                CAMPURE
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wide bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            CAMPURE ADMIN
          </h1>
          <p className="text-sm text-blue-200/90 mt-2 leading-relaxed font-light">
            សូមបញ្ចូលគណនីរបស់អ្នកដើម្បីចូលកាន់ប្រព័ន្ធគ្រប់គ្រង
          </p>
        </div>

        {/* Error Message Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/40 text-red-200 text-sm leading-relaxed rounded-2xl text-center backdrop-blur-md">
            {errorMsg}
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleLogin} className="space-y-5">

          {/* Username Field */}
          <div>
            <label className="block text-[13px] font-semibold tracking-wide text-blue-200 mb-2">
              Username ឬ Email
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-blue-300/70 group-focus-within:text-cyan-400 transition-colors">
                <Mail size={18} />
              </span>
              <input
                type="text"
                placeholder="admin@campure.com"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-800/60 border border-white/15 rounded-2xl text-[15px] text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:bg-slate-800 focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"
                required
                autoComplete="username"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-[13px] font-semibold tracking-wide text-blue-200 mb-2">
              Password
            </label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-blue-300/70 group-focus-within:text-cyan-400 transition-colors">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-12 py-3.5 bg-slate-800/60 border border-white/15 rounded-2xl text-[15px] text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:bg-slate-800 focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-300/70 hover:text-cyan-300 transition-colors cursor-pointer"
                aria-label={showPassword ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-3.5 px-4 rounded-2xl font-semibold text-[15px] tracking-wide text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>កំពុងចូល...</span>
              </>
            ) : (
              <>
                <span>ចូលកាន់ប្រព័ន្ធ (Sign In)</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Footer info inside card */}
        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-[11px] text-blue-300/70">
            © {new Date().getFullYear()} CAMPURE CO., LTD. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
}