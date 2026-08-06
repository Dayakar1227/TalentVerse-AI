import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy, Users, Eye, Heart, TrendingUp, Link2, Upload,
  CheckCircle, Clock, ArrowUpRight, Sparkles, Zap, MoreHorizontal
} from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboardStats, getPortfolioItems, resolveAssetUrl } from '../lib/api.js';

const emptyChart = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(n => ({ name: n, views: 0 }));

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="bg-surface-700 border border-surface-600 rounded-xl px-3 py-2 text-xs shadow-card">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="font-bold text-white">{payload[0].value} views</p>
    </div>
  );
  return null;
};

export default function Dashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [shareMsg, setShareMsg] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardStats(), getPortfolioItems()])
      .then(([stats, items]) => { if (active) { setDashboard(stats); setPortfolio(items); } })
      .catch(() => { if (active) { setDashboard(null); setPortfolio([]); } })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const chartData = dashboard?.chart_data?.length ? dashboard.chart_data : emptyChart;
  const portfolioViews = portfolio.reduce((t, i) => t + (i.views || 0), 0);
  const appreciations = portfolio.reduce((t, i) => t + (i.likes || 0), 0);
  const trustScore = Math.round(dashboard?.trust_score ?? user.trustScore ?? 50);
  const trustLevel = dashboard?.trust_score_level ?? user.trustScoreLevel ?? 'Newcomer';
  const profileLink = `${window.location.origin}${window.location.pathname}#/profile/${user.id}`;

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(profileLink); setShareMsg('Copied!'); }
    catch { window.prompt('Copy your profile link', profileLink); setShareMsg('Generated!'); }
    setTimeout(() => setShareMsg(''), 2000);
  };

  const stats = useMemo(() => [
    { label: 'Portfolio Items', value: dashboard?.portfolio_count ?? user.portfolioCount ?? 0, icon: Users, color: 'text-brand-400', bg: 'bg-brand-500/10', delta: '+2 this week' },
    { label: 'Total Views', value: portfolioViews, icon: Eye, color: 'text-blue-400', bg: 'bg-blue-500/10', delta: 'Live' },
    { label: 'Appreciations', value: appreciations, icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10', delta: 'Live' },
    { label: 'Trust Score', value: `${trustScore}%`, icon: TrendingUp, color: 'text-gold-400', bg: 'bg-gold-500/10', delta: trustLevel },
  ], [appreciations, dashboard?.portfolio_count, portfolioViews, trustLevel, trustScore, user.portfolioCount]);

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Dashboard</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white">
            Namaste, <span className="text-gradient-brand">{user.name.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {portfolio.length ? 'Here\'s how your creative journey looks.' : 'Upload your first portfolio piece to get started.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gold-500/10 border border-gold-500/20">
            <Trophy className="w-4 h-4 text-gold-400" />
            <span className="text-sm font-semibold text-gold-400">{trustLevel}</span>
          </div>
          <button onClick={handleShare}
            className="btn-primary text-sm py-2">
            <Link2 className="w-4 h-4" />
            {shareMsg || 'Share Profile'}
          </button>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="card-hover p-4 group">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-fast" />
              </div>
              <p className="text-xs text-slate-500 mb-0.5">{stat.label}</p>
              <p className="text-xl font-bold font-display text-white">{stat.value}</p>
              <p className="text-xs text-slate-600 mt-1">{stat.delta}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — chart + uploads */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-white text-sm">Engagement Analytics</h3>
                <p className="text-xs text-slate-500">Portfolio views this week</p>
              </div>
              <select className="bg-surface-600 border border-surface-500 text-xs text-slate-300 px-2.5 py-1.5 rounded-lg outline-none">
                <option>Last 7 Days</option>
                <option>Last Month</option>
              </select>
            </div>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gView" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9166ff" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#9166ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="views" stroke="#9166ff" strokeWidth={2} fill="url(#gView)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Portfolio uploads */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white text-sm">Your Work</h3>
              <Link to="/upload" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 font-medium">
                Upload more <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="card rounded-xl h-36 animate-pulse bg-surface-600" />
                ))
              ) : portfolio.length ? portfolio.map((work, i) => (
                <motion.div key={work.id}
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.08 }}
                  className="group relative card rounded-xl overflow-hidden cursor-pointer hover:border-brand-500/40 transition-fast"
                >
                  {String(work.image_url).includes('.mp4') ? (
                    <video src={resolveAssetUrl(work.image_url)} className="w-full h-28 object-cover" muted />
                  ) : (
                    <img src={resolveAssetUrl(work.image_url)} alt={work.title} className="w-full h-28 object-cover group-hover:scale-105 transition-slow" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-fast" />
                  <div className="p-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-white truncate">{work.title}</p>
                      {work.verification_status === 'verified' && <CheckCircle className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500">{work.category}</p>
                  </div>
                </motion.div>
              )) : (
                <Link to="/upload" className="col-span-3 flex flex-col items-center justify-center gap-3 border border-dashed border-surface-600 rounded-xl p-8 text-center hover:border-brand-500/40 transition-fast group">
                  <div className="p-3 rounded-xl bg-brand-500/10 group-hover:bg-brand-500/20 transition-fast">
                    <Upload className="w-5 h-5 text-brand-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Upload your first work</p>
                    <p className="text-xs text-slate-500 mt-0.5">Build your verified portfolio</p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Right — trust + quick actions */}
        <div className="space-y-4">
          {/* Trust score card */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            className="gradient-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-gold-400" />
              <span className="text-sm font-semibold text-white">Your Trust Score</span>
            </div>
            <div className="flex items-end justify-between mb-3">
              <span className="text-4xl font-display font-bold text-gradient">{trustScore}%</span>
              <span className="text-sm font-semibold text-brand-400 mb-1">{trustLevel}</span>
            </div>
            <div className="h-2 bg-surface-600 rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${trustScore}%` }} transition={{ duration: 1.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-brand-500 to-gold-400 rounded-full"
              />
            </div>
            <p className="text-xs text-slate-500">Upload & verify more work to increase your score</p>
          </motion.div>

          {/* Quick actions */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32 }}
            className="card p-4 space-y-2">
            <h3 className="text-sm font-semibold text-white mb-3">Quick Actions</h3>
            {[
              { label: 'Upload portfolio', to: '/upload', icon: Upload, color: 'text-brand-400 bg-brand-500/10' },
              { label: 'Find collaborations', to: '/collaborations', icon: Users, color: 'text-teal-400 bg-teal-500/10' },
              { label: 'Browse jobs', to: '/jobs', icon: Trophy, color: 'text-gold-400 bg-gold-500/10' },
            ].map(a => {
              const Icon = a.icon;
              return (
                <Link key={a.to} to={a.to}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-600 transition-fast group">
                  <div className={`p-1.5 rounded-lg ${a.color.split(' ')[1]}`}>
                    <Icon className={`w-3.5 h-3.5 ${a.color.split(' ')[0]}`} />
                  </div>
                  <span className="text-sm text-slate-300 group-hover:text-white transition-fast">{a.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 ml-auto group-hover:text-slate-400 transition-fast" />
                </Link>
              );
            })}
          </motion.div>

          {/* Next steps */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="card p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Complete Your Profile</h3>
            <div className="space-y-2.5">
              {[
                { label: !user.bio ? 'Add a bio' : 'Bio added ✓', done: !!user.bio },
                { label: !user.avatar?.includes('dicebear') ? 'Profile photo ✓' : 'Upload profile photo', done: !user.avatar?.includes('dicebear') },
                { label: (user.roles?.length > 0) ? 'Roles added ✓' : 'Add your roles', done: user.roles?.length > 0 },
                { label: 'Upload portfolio work', done: (portfolio.length > 0) },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? 'bg-teal-500/20 border border-teal-500/40' : 'bg-surface-600 border border-surface-500'}`}>
                    {step.done && <CheckCircle className="w-3 h-3 text-teal-400" />}
                  </div>
                  <span className={`text-xs ${step.done ? 'text-slate-500 line-through' : 'text-slate-300'}`}>{step.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
