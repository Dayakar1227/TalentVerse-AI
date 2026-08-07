import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MapPin, Search, Plus, MessageSquare, Navigation, Sparkles, Heart, Loader2, ArrowUpRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { expressCollaborationInterest, getCollaborations, createCollaboration, resolveAssetUrl } from '../lib/api.js';
import { FILM_CRAFTS } from '../data/mockData.js';

const budgetStyles = {
  'Passion Project': 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  'Split': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  'Low Budget': 'text-teal-400 bg-teal-500/10 border-teal-500/20',
  'Paid': 'text-gold-400 bg-gold-500/10 border-gold-500/20',
};

const BUDGET_TYPES = ['Passion Project', 'Split', 'Low Budget', 'Paid'];
const COLLAB_CATEGORIES = ['Film', 'Short Film', 'Music Video', 'OTT', 'Documentary', 'Photography', 'Modelling', 'Animation', 'Theatre'];

function timeAgo(value) {
  if (!value) return 'recently';
  const d = new Date(value);
  if (isNaN(d)) return 'recently';
  const diff = Math.floor((Date.now() - d) / 1000);
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

export default function CollaborationsPage({ user }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isLocating, setIsLocating] = useState(false);
  const [collaborations, setCollaborations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(new Set());
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    category: 'Film', budget_type: 'Passion Project', roles_needed: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    getCollaborations({ category: filter, search })
      .then(data => { if (active) setCollaborations(data || []); })
      .catch(err => { if (active) setError(err.message || 'Could not load collaborations.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [filter, search]);

  const handleLocate = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          const d = await r.json();
          setSearch(d.address?.city || d.address?.town || d.address?.county || '');
          setFilter('All');
        } catch { /* ignore */ } finally { setIsLocating(false); }
      }, () => setIsLocating(false));
    } else setIsLocating(false);
  };

  const handleConnect = async (collab) => {
    try { await expressCollaborationInterest(collab.id); } catch { /* retry later */ }
    if (collab.creator_id) navigate(`/profile/${collab.creator_id}?chat=1`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!form.title.trim() || !form.location.trim()) {
      setCreateError('Title and location are required.'); return;
    }
    setCreating(true);
    try {
      const rolesArray = form.roles_needed.split(',').map(r => r.trim()).filter(Boolean);
      const newCollab = await createCollaboration({
        title: form.title, description: form.description, location: form.location,
        category: form.category, budget_type: form.budget_type,
        roles_needed: rolesArray.length ? rolesArray : [form.category],
        is_open: true,
      });
      setCollaborations(prev => [newCollab, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', location: '', category: 'Film', budget_type: 'Passion Project', roles_needed: '' });
    } catch (err) {
      setCreateError(err.message || 'Failed to post collaboration.');
    } finally { setCreating(false); }
  };

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Location-based Matching</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Film Collaborations</h1>
          <p className="text-sm text-slate-400 mt-1">Find your crew, cast, or co-creator — near you or across India.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleLocate}
            className={`btn-secondary text-sm py-2 ${isLocating ? 'opacity-75' : ''}`}>
            <Navigation className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            {isLocating ? 'Locating...' : 'Detect City'}
          </button>
          <button onClick={() => setShowCreate(true)} className="btn-primary text-sm py-2 px-3">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Search + filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search by city, craft, or project name..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="input pl-9 py-2.5 text-sm" />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {['All', 'Film', 'Short Film', 'Music Video', 'OTT', 'Documentary', 'Photography', 'Modelling'].map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-fast border ${
                filter === cat
                  ? 'bg-brand-500/15 border-brand-500/40 text-brand-300'
                  : 'bg-surface-700 border-surface-600 text-slate-400 hover:text-white'
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="card h-56 animate-pulse bg-surface-700" />
          ))
        ) : collaborations.length ? collaborations.map((collab, i) => (
          <motion.div key={collab.id}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="card-hover flex flex-col overflow-hidden">
            <div className="p-5 flex-1">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={resolveAssetUrl(collab.creator_avatar) || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(collab.creator_name || 'TV')}`}
                    className="w-10 h-10 rounded-xl object-cover border border-surface-500"
                    alt={collab.creator_name}
                  />
                  <div>
                    <h3 className="font-semibold text-white text-sm leading-tight">{collab.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">by {collab.creator_name} · {timeAgo(collab.created_at)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className={`badge border text-xs ${budgetStyles[collab.budget_type] || 'bg-surface-600 text-slate-400'}`}>
                    {collab.budget_type}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="w-3 h-3" />{collab.location}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">{collab.description}</p>

              <div>
                <p className="text-xs text-slate-600 font-semibold uppercase tracking-widest mb-2">Roles Needed</p>
                <div className="flex flex-wrap gap-1.5">
                  {(collab.roles_needed || []).map(role => (
                    <span key={role} className="badge bg-surface-600 border border-surface-500 text-slate-300 text-xs">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-surface-700 px-5 py-3">
              <span className="text-xs text-slate-500">{collab.interested_count || 0} interested</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLiked(p => { const n = new Set(p); n.has(collab.id) ? n.delete(collab.id) : n.add(collab.id); return n; })}
                  className={`p-2 rounded-lg transition-fast ${liked.has(collab.id) ? 'text-rose-400 bg-rose-500/10' : 'text-slate-500 hover:text-rose-400 hover:bg-surface-600'}`}>
                  <Heart className="w-4 h-4" fill={liked.has(collab.id) ? 'currentColor' : 'none'} />
                </button>
                <button onClick={() => handleConnect(collab)}
                  className="btn-primary text-xs py-2 px-4">
                  <MessageSquare className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="lg:col-span-2 flex flex-col items-center gap-4 py-16 text-center card rounded-2xl">
            <Users className="w-10 h-10 text-slate-600" />
            <div>
              <p className="font-semibold text-white">No collaborations found</p>
              <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or be the first to post!</p>
            </div>
            <button onClick={() => setShowCreate(true)} className="btn-primary text-sm mt-2">
              <Plus className="w-4 h-4" /> Post a Collaboration
            </button>
          </div>
        )}
      </div>

      {/* Featured categories */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: 'Bollywood Feature Films', desc: 'Connect with directors, DPs, and actors for Mumbai productions.', color: 'from-indigo-600/80 to-indigo-800/80', icon: '🎬' },
          { title: 'OTT & Web Series', desc: 'Build your crew for Netflix, Prime, and Hotstar originals.', color: 'from-brand-600/80 to-brand-800/80', icon: '📺' },
          { title: 'Regional Cinema', desc: 'Tamil, Telugu, Kannada, Malayalam — find pan-India talent.', color: 'from-teal-600/80 to-teal-800/80', icon: '🌏' },
        ].map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
            onClick={() => { setFilter(c.title.split(' ')[0]); window.scrollTo({top:0,behavior:'smooth'}); }}
            className={`relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${c.color} border border-white/10 cursor-pointer group hover:scale-[1.02] transition-fast`}>
            <div className="text-3xl mb-3">{c.icon}</div>
            <h3 className="font-display font-bold text-white text-lg mb-1">{c.title}</h3>
            <p className="text-xs text-white/70">{c.desc}</p>
            <ArrowUpRight className="absolute top-4 right-4 w-5 h-5 text-white/40 group-hover:text-white/70 transition-fast" />
          </motion.div>
        ))}
      </div>

      {/* ── Create Collaboration Modal ── */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.form onSubmit={handleCreate}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg bg-surface-800 border border-surface-600 rounded-2xl shadow-glow p-6 space-y-4 max-h-[90vh] overflow-y-auto scrollbar-hide">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-white text-lg">Post a Collaboration</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Find crew, cast, or co-creators for your project</p>
                </div>
                <button type="button" onClick={() => setShowCreate(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-600 transition-fast">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Project Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} required
                  placeholder='e.g. Short Film: "The Tea Stall"' className="input text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))}
                  rows={3} placeholder="Describe your project and what kind of people you're looking for..."
                  className="input text-sm resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Location *</label>
                  <input value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} required
                    placeholder="Mumbai, Andheri" className="input text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} className="input text-sm">
                    {COLLAB_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Budget Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {BUDGET_TYPES.map(bt => (
                    <button key={bt} type="button" onClick={() => setForm(f => ({...f, budget_type: bt}))}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-fast ${form.budget_type === bt ? 'bg-brand-500/15 border-brand-500/40 text-brand-300' : 'bg-surface-700 border-surface-600 text-slate-400 hover:text-white'}`}>
                      {bt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Roles Needed</label>
                <input value={form.roles_needed} onChange={e => setForm(f => ({...f, roles_needed: e.target.value}))}
                  placeholder="Director, Cinematographer, Actor..." className="input text-sm" />
                <p className="text-xs text-slate-500 mt-1">Separate multiple roles with commas</p>
              </div>

              {createError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2 text-sm text-red-400">{createError}</div>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost text-sm flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary text-sm flex-1 justify-center disabled:opacity-50">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Posting...' : 'Post Collaboration'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
