import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Zap, Users, Play, ChevronRight, MapPin, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import Logo from '../components/Logo.jsx';
import { FILM_CRAFTS } from '../data/mockData.js';

const stats = [
  { value: '24', label: 'Film Crafts Covered' },
  { value: '8,000+', label: 'Verified Talents' },
  { value: '500+', label: 'Production Houses' },
  { value: '₹12Cr+', label: 'Projects Unlocked' },
];

const howItWorks = [
  { step: '01', title: 'Choose your craft', desc: 'Select from all 24 crafts of filmmaking — acting, direction, VFX, sound, modelling and more.', icon: '🎬' },
  { step: '02', title: 'Upload your reel', desc: 'Showcase your work. Every upload gets a TalentVerse verification ID — proving authenticity.', icon: '📽️' },
  { step: '03', title: 'Get discovered', desc: 'Production houses, casting directors, and fellow creators find you by craft, location, and trust score.', icon: '🌟' },
  { step: '04', title: 'Collaborate & grow', desc: 'Post or join collaboration invitations for films, shoots, and projects happening near you.', icon: '🤝' },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <div className="min-h-screen bg-surface-900 text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-surface-900/95 backdrop-blur-xl border-b border-surface-700' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="md" />
          <div className="hidden md:flex items-center gap-8">
            {['How It Works', 'Crafts', 'For Studios'].map(item => (
              <a key={item} href="#" className="text-sm text-slate-400 hover:text-white transition-fast">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth" className="text-sm text-slate-300 hover:text-white px-4 py-2 rounded-xl hover:bg-surface-700 transition-fast">
              Sign In
            </Link>
            <Link to="/auth" className="btn-primary text-sm py-2">
              Join Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold-500/10 rounded-full blur-[80px]" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-rose-500/8 rounded-full blur-[80px]" />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm text-brand-300 mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            India's Platform for Film Talent — All 24 Crafts
            <ChevronRight className="w-3.5 h-3.5" />
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-bold text-white leading-[1.05] mb-6">
            Your craft.<br />
            <span className="text-gradient">Your reel.</span><br />
            Your career.
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            TalentVerse connects India's film talent — actors, directors, DPs, editors, VFX artists, models, sound designers & all 24 crafts — with production houses, studios and collaborators.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/auth" className="btn-primary px-8 py-3.5 text-base font-semibold glow-brand">
              Showcase Your Craft <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/auth" className="flex items-center gap-3 text-slate-300 hover:text-white transition-fast group">
              <div className="w-10 h-10 rounded-full bg-surface-700 border border-surface-600 flex items-center justify-center group-hover:border-brand-500/40 transition-fast">
                <Play className="w-4 h-4 ml-0.5" />
              </div>
              For Recruiters & Studios
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <p className="font-display text-2xl font-bold text-gradient-brand">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm text-brand-400 font-semibold uppercase tracking-widest mb-3">Simple & Powerful</p>
          <h2 className="font-display text-4xl font-bold text-white mb-4">How TalentVerse works</h2>
          <p className="text-slate-400 max-w-xl mx-auto">From aspiring artist to working professional — your journey starts here.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {howItWorks.map((h, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="card-hover p-6 relative">
              <div className="text-4xl mb-4">{h.icon}</div>
              <span className="absolute top-4 right-4 text-xs font-mono text-slate-600">{h.step}</span>
              <h3 className="font-semibold text-white mb-2">{h.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{h.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: Shield, title: 'Verified Portfolios', desc: 'Every reel, photo, and work upload gets a unique TalentVerse verification ID — proving it\'s yours.', color: 'text-teal-400 bg-teal-500/10' },
            { icon: MapPin, title: 'Location-based Collabs', desc: 'Find filmmakers, actors, and crew members near you. Post or join projects happening in your city.', color: 'text-brand-400 bg-brand-500/10' },
            { icon: Zap, title: 'Trust Score', desc: 'Earn a reputation score based on your verified work, collaborations, and recruiter reviews.', color: 'text-gold-400 bg-gold-500/10' },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="card-hover p-6">
                <div className={`p-3 rounded-xl ${f.color.split(' ')[1]} w-fit mb-4`}>
                  <Icon className={`w-5 h-5 ${f.color.split(' ')[0]}`} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 24 Crafts grid */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-sm text-brand-400 font-semibold uppercase tracking-widest mb-3">Complete Film Ecosystem</p>
          <h2 className="font-display text-3xl font-bold text-white mb-3">All 24 crafts of filmmaking</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Every role that makes a film — all on one platform.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {FILM_CRAFTS.map((c, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }} viewport={{ once: true }}
              whileHover={{ y: -3 }}
              className={`card p-3 text-center cursor-pointer bg-gradient-to-b ${c.color} hover:border-white/10 transition-fast`}>
              <div className="text-2xl mb-1.5">{c.emoji}</div>
              <p className="text-xs font-semibold text-white leading-tight">{c.craft}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dual CTA — Talents vs Studios */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* For talent */}
          <div className="relative overflow-hidden rounded-2xl p-8"
            style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.3), rgba(124,58,255,0.1))', border: '1px solid rgba(124,58,255,0.3)' }}>
            <div className="absolute right-0 bottom-0 text-8xl opacity-10 pointer-events-none">🎬</div>
            <div className="relative">
              <Camera className="w-8 h-8 text-brand-400 mb-4" />
              <h3 className="font-display text-2xl font-bold text-white mb-2">For Film Talent</h3>
              <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                Actors, directors, DPs, editors, VFX artists, models — build your verified reel and get discovered by India's top production houses.
              </p>
              <Link to="/auth" className="btn-primary text-sm py-2.5">
                Build Your Reel <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          {/* For studios */}
          <div className="relative overflow-hidden rounded-2xl p-8"
            style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.2), rgba(251,191,36,0.05))', border: '1px solid rgba(251,191,36,0.25)' }}>
            <div className="absolute right-0 bottom-0 text-8xl opacity-10 pointer-events-none">🏛️</div>
            <div className="relative">
              <Users className="w-8 h-8 text-gold-400 mb-4" />
              <h3 className="font-display text-2xl font-bold text-white mb-2">For Production Houses</h3>
              <p className="text-sm text-slate-300 mb-5 leading-relaxed">
                Film studios, VFX companies, modelling agencies — post jobs, discover verified talent by craft & location, and build your crew.
              </p>
              <Link to="/auth" className="btn-secondary text-sm py-2.5 border-gold-500/30 text-gold-300 hover:bg-gold-500/10">
                Join as Recruiter <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-700 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-xs text-slate-500">© 2026 TalentVerse. Built for India's film & creative industry.</p>
          <div className="flex gap-4">
            {['Privacy', 'Terms', 'Support'].map(l => (
              <a key={l} href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-fast">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
