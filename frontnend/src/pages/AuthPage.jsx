import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, Sparkles, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../components/Logo.jsx';
import { loginUser, registerUser } from '../lib/api.js';

const features = [
  'AI-powered job matching',
  'Verified portfolio system',
  'Trust-score reputation',
  'Connect with top creators',
];

export default function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('CREATIVE');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = isLogin
        ? await loginUser({ email: form.email, password: form.password })
        : await registerUser({ name: form.name, email: form.email, password: form.password, role, skills: [] });
      onLogin(user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 relative overflow-hidden p-12"
        style={{ background: 'linear-gradient(135deg, #0d0e1a 0%, #1a0a3a 50%, #0d1a2a 100%)' }}>

        {/* Decorative blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-gold-500/15 rounded-full blur-3xl" />
          <div className="absolute top-2/3 left-1/3 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
          />
        </div>

        <div className="relative">
          <Logo size="md" />
        </div>

        <div className="relative space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="font-display text-4xl font-bold text-white leading-tight mb-4">
              Where India's <span className="text-gradient">creative talent</span> meets opportunity.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Join thousands of photographers, filmmakers, writers, and artists building their verified creative careers.
            </p>
          </motion.div>

          <div className="space-y-3">
            {features.map((f, i) => (
              <motion.div key={f} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.1 }}
                className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                </div>
                <span className="text-sm text-slate-300">{f}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <img src="https://api.dicebear.com/9.x/initials/svg?seed=Arjun+Mehra" className="w-10 h-10 rounded-full" alt="testimonial" />
              <div>
                <p className="text-sm font-semibold text-white">Arjun Mehra</p>
                <p className="text-xs text-slate-400">Cinematographer, Mumbai</p>
              </div>
              <div className="ml-auto flex">
                {[...Array(5)].map((_, i) => <span key={i} className="text-gold-400 text-xs">★</span>)}
              </div>
            </div>
            <p className="text-xs text-slate-400 italic leading-relaxed">
              "Got my first OTT project within 2 weeks of joining. The trust score system made clients take me seriously."
            </p>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="md" />
          </div>

          <div className="mb-8">
            <h3 className="font-display text-2xl font-bold text-white mb-1">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h3>
            <p className="text-sm text-slate-400">
              {isLogin ? 'Sign in to your TalentVerse account.' : 'Start your creative journey today.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selector */}
            <AnimatePresence>
              {!isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      { v: 'CREATIVE', label: 'Creative', icon: <Sparkles className="w-4 h-4" /> },
                      { v: 'RECRUITER', label: 'Recruiter', icon: <Briefcase className="w-4 h-4" /> },
                    ].map(opt => (
                      <button key={opt.v} type="button" onClick={() => setRole(opt.v)}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-fast ${role === opt.v ? 'bg-brand-500/15 border-brand-500/40 text-brand-300' : 'bg-surface-700 border-surface-600 text-slate-400 hover:border-surface-500'}`}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Name (register only) */}
            <AnimatePresence>
              {!isLogin && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input name="name" type="text" value={form.name} onChange={handleChange}
                      placeholder="Full Name" required={!isLogin}
                      className="input pl-10" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="Email address" required
                className="input pl-10" />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange}
                placeholder="Password" minLength={8} required
                className="input pl-10 pr-11" />
              <button type="button" onClick={() => setShowPassword(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-fast">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {isLogin && (
              <div className="text-right">
                <button type="button" className="text-xs text-brand-400 hover:text-brand-300 transition-fast">Forgot password?</button>
              </div>
            )}

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" disabled={isSubmitting}
              className="btn-primary w-full justify-center py-3 text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Please wait...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setIsLogin(v => !v); setError(''); }}
              className="text-brand-400 hover:text-brand-300 font-semibold transition-fast">
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
