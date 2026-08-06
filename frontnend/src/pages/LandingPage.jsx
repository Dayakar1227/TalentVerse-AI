import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Zap, Users, Play, ChevronRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import Logo from '../components/Logo.jsx';

const categories = [
  { label: 'Photographers', count: '2.4k+', emoji: '📸', color: 'from-violet-500/20 to-violet-500/5' },
  { label: 'Video Editors', count: '1.8k+', emoji: '🎬', color: 'from-blue-500/20 to-blue-500/5' },
  { label: 'Digital Artists', count: '3.1k+', emoji: '🎨', color: 'from-pink-500/20 to-pink-500/5' },
  { label: 'Story Writers', count: '900+', emoji: '✍️', color: 'from-amber-500/20 to-amber-500/5' },
  { label: 'Directors', count: '650+', emoji: '🎭', color: 'from-teal-500/20 to-teal-500/5' },
  { label: 'Content Creators', count: '5k+', emoji: '📱', color: 'from-rose-500/20 to-rose-500/5' },
];

const stats = [
  { value: '12,000+', label: 'Verified Creatives' },
  { value: '₹4.2Cr', label: 'Earnings Unlocked' },
  { value: '850+', label: 'Companies Hiring' },
  { value: '98%', label: 'Satisfaction Rate' },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-surface-900 text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-surface-900/95 backdrop-blur-xl border-b border-surface-700' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo size="md" />
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Creators', 'Pricing'].map(item => (
              <a key={item} href="#" className="text-sm text-slate-400 hover:text-white transition-fast">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth" className="text-sm text-slate-300 hover:text-white transition-fast px-4 py-2 rounded-xl hover:bg-surface-700">
              Sign In
            </Link>
            <Link to="/auth" className="btn-primary text-sm py-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold-500/10 rounded-full blur-[80px]" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm text-brand-300 mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            India's #1 Creative Talent Platform
            <ChevronRight className="w-3.5 h-3.5" />
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-bold text-white leading-[1.05] mb-6">
            Where creative<br />
            <span className="text-gradient">talent meets</span><br />
            opportunity.
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Build your verified portfolio, find collaborators across India, and land your dream creative role — all in one platform built for Bharat's creative economy.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/auth" className="btn-primary px-8 py-3.5 text-base font-semibold glow-brand">
              Start for Free <ArrowRight className="w-5 h-5" />
            </Link>
            <button className="flex items-center gap-3 text-slate-300 hover:text-white transition-fast group">
              <div className="w-10 h-10 rounded-full bg-surface-700 border border-surface-600 flex items-center justify-center group-hover:border-brand-500/40 transition-fast">
                <Play className="w-4 h-4 ml-0.5" />
              </div>
              Watch demo
            </button>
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

      {/* Features */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-sm text-brand-400 font-semibold uppercase tracking-widest mb-3">Why TalentVerse</p>
          <h2 className="font-display text-4xl font-bold text-white mb-4">Built for every creative mind</h2>
          <p className="text-slate-400 max-w-xl mx-auto">From Mumbai's film studios to Bengaluru's digital agencies — one platform for all.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { icon: Shield, title: 'Verified Portfolios', desc: 'Every work piece gets a unique verification ID proving authenticity and originality.', color: 'text-teal-400 bg-teal-500/10' },
            { icon: Zap, title: 'Trust Score System', desc: 'Your reputation score grows as you verify work, collaborate, and earn reviews from top clients.', color: 'text-brand-400 bg-brand-500/10' },
            { icon: Users, title: 'Creative Collaborations', desc: 'Find your next crew across India — from short films to Instagram campaigns.', color: 'text-gold-400 bg-gold-500/10' },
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

        {/* Creative categories */}
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold text-white mb-2">All creative disciplines</h2>
          <p className="text-slate-400">From visual arts to storytelling — every creative genre, one home.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }} viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className={`card p-4 text-center cursor-pointer bg-gradient-to-b ${c.color} hover:border-white/10 transition-fast`}>
              <div className="text-3xl mb-2">{c.emoji}</div>
              <p className="text-sm font-semibold text-white">{c.label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{c.count}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative overflow-hidden rounded-3xl p-12"
            style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.3) 0%, rgba(251,191,36,0.15) 100%)', border: '1px solid rgba(124,58,255,0.3)' }}>
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-brand-500/20 rounded-full blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="font-display text-4xl font-bold text-white mb-4">
                Ready to build your creative career?
              </h2>
              <p className="text-slate-300 mb-8 max-w-xl mx-auto">
                Join India's most trusted creative platform. Free to start, no credit card required.
              </p>
              <Link to="/auth" className="btn-primary px-10 py-4 text-base font-semibold glow-brand inline-flex">
                Join TalentVerse <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-700 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-xs text-slate-500">© 2026 TalentVerse. Made with ❤️ for India's creative community.</p>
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
