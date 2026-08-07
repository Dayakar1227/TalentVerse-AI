import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Briefcase, Star, Clock, CheckCircle, Loader2, SlidersHorizontal, Bookmark, ArrowUpRight, Film, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { mockJobs, JOB_CATEGORIES } from '../data/mockData.js';
import { applyToJob, getJobs } from '../lib/api.js';

const typeColors = {
  'Full-time':  'text-teal-400 bg-teal-500/10 border-teal-500/20',
  'Contract':   'text-blue-400 bg-blue-500/10 border-blue-500/20',
  'Freelance':  'text-gold-400 bg-gold-500/10 border-gold-500/20',
  'Internship': 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

export default function JobsPage({ user }) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [error, setError] = useState('');
  const [apiJobs, setApiJobs] = useState([]);
  const [apiLoading, setApiLoading] = useState(true);

  // Load real jobs from API, fall back to mock
  useEffect(() => {
    let active = true;
    setApiLoading(true);
    getJobs({ category: filter, search, limit: 30 })
      .then(data => { if (active) setApiJobs(data || []); })
      .catch(() => { if (active) setApiJobs([]); })
      .finally(() => { if (active) setApiLoading(false); });
    return () => { active = false; };
  }, [filter, search]);

  // Merge: real API jobs first, then mock jobs not already in API (by title match)
  const filteredJobs = apiLoading
    ? []
    : (() => {
        const allJobs = [...apiJobs, ...mockJobs.filter(m =>
          !apiJobs.some(a => a.title?.toLowerCase() === m.title?.toLowerCase())
        )];
        return allJobs.filter(job =>
          (filter === 'All' || job.category === filter) &&
          (!search || job.title?.toLowerCase().includes(search.toLowerCase()) ||
           job.company?.toLowerCase().includes(search.toLowerCase()) ||
           job.location?.toLowerCase().includes(search.toLowerCase()))
        );
      })();

  const handleApply = async (jobId) => {
    try {
      setError('');
      setApplyingJobId(jobId);
      await applyToJob(jobId);
      setAppliedJobs(prev => new Set([...prev, jobId]));
    } catch (err) {
      setError(err.message || 'Failed to apply. Please try again.');
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mb-1">Castings & Opportunities</p>
          <h1 className="font-display text-2xl font-bold text-white">Film Industry Jobs</h1>
          <p className="text-sm text-slate-400 mt-1">Roles from Bollywood, Tollywood, OTT platforms & top studios.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Search roles, studios, city..." value={search}
              onChange={e => setSearch(e.target.value)} className="input pl-9 py-2.5 text-sm" />
          </div>
          <button className="p-2.5 btn-secondary" title="Filter">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {/* Craft filter chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {JOB_CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-fast border flex-shrink-0 ${
              filter === cat
                ? 'bg-brand-500/15 border-brand-500/40 text-brand-300'
                : 'bg-surface-700 border-surface-600 text-slate-400 hover:border-surface-500 hover:text-white'
            }`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Jobs grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {apiLoading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="card h-44 animate-pulse bg-surface-700 rounded-2xl" />)
        ) : filteredJobs.length > 0 ? filteredJobs.map((job, i) => {
          const canApply = user.trustScore >= job.minTrustScore;
          const applied = appliedJobs.has(job.id);
          const applying = applyingJobId === job.id;
          return (
            <motion.div key={job.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="card-hover p-5 group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-surface-600 border border-surface-500 flex items-center justify-center group-hover:border-brand-500/30 transition-fast flex-shrink-0">
                    <Film className="w-5 h-5 text-slate-400 group-hover:text-brand-400 transition-fast" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white text-sm group-hover:text-brand-300 transition-fast leading-tight">{job.title}</h3>
                    <Link to={`/company/${job.companyId}`}
                      className="text-xs text-slate-500 hover:text-brand-400 transition-fast truncate block">{job.company}</Link>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                  {canApply ? (
                    <span className="badge bg-teal-500/10 border border-teal-500/20 text-teal-400">
                      <CheckCircle className="w-3 h-3" /> Eligible
                    </span>
                  ) : (
                    <span className="badge bg-surface-600 border border-surface-500 text-slate-400">
                      <Star className="w-3 h-3" /> {job.minTrustScore}+
                    </span>
                  )}
                  <button
                    onClick={() => setSavedJobs(p => { const n = new Set(p); n.has(job.id) ? n.delete(job.id) : n.add(job.id); return n; })}
                    className={`p-1.5 rounded-lg transition-fast ${savedJobs.has(job.id) ? 'text-gold-400 bg-gold-500/10' : 'text-slate-500 hover:text-white hover:bg-surface-600'}`}>
                    <Bookmark className="w-4 h-4" fill={savedJobs.has(job.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>

              {/* Description */}
              {job.description && (
                <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-2">{job.description}</p>
              )}

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-400"><MapPin className="w-3.5 h-3.5 flex-shrink-0" /><span className="truncate">{job.location}</span></div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                  <span className="text-gold-400 text-xs">₹</span>{job.salary}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400"><Clock className="w-3.5 h-3.5" />{job.type}</div>
                <div>
                  <span className={`badge border text-xs ${typeColors[job.type] || 'bg-surface-600 text-slate-400'}`}>{job.category}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => handleApply(job.id)}
                  disabled={applied || applying || !canApply}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-fast ${
                    applied ? 'bg-teal-500/10 border border-teal-500/20 text-teal-400 cursor-default'
                    : !canApply ? 'bg-surface-600 text-slate-500 cursor-not-allowed'
                    : 'btn-primary'
                  }`}>
                  {applying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {applied ? '✓ Applied' : !canApply ? `Need ${job.minTrustScore}+ score` : 'Apply Now'}
                </button>
                <Link to={`/company/${job.companyId}`} className="p-2.5 btn-secondary">
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          );
        }) : (
          <div className="lg:col-span-2 flex flex-col items-center gap-4 py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface-700 flex items-center justify-center">
              <Search className="w-7 h-7 text-slate-500" />
            </div>
            <div>
              <p className="font-semibold text-white">No roles found</p>
              <p className="text-sm text-slate-400 mt-1">Try a different craft or search term</p>
            </div>
            <button onClick={() => { setFilter('All'); setSearch(''); }} className="btn-ghost text-sm">Clear filters</button>
          </div>
        )}
      </div>

      {/* Studio CTA */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        className="relative overflow-hidden rounded-2xl p-8 text-center"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.25), rgba(251,191,36,0.1))', border: '1px solid rgba(124,58,255,0.25)' }}>
        <div className="absolute right-0 top-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h2 className="font-display text-2xl font-bold text-white mb-2">Casting for a film or production?</h2>
          <p className="text-slate-300 text-sm mb-5">Post a casting call and reach India's most verified film talent — actors, crew, models and more.</p>
          <Link to="/auth" className="btn-primary inline-flex px-6 py-2.5">Post a Casting Call <ArrowUpRight className="w-4 h-4" /></Link>
        </div>
      </motion.div>
    </div>
  );
}

