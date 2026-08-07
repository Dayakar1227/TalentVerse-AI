import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Building2, Globe, ArrowLeft, CheckCircle, ExternalLink, Users, ArrowUpRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { mockCompanies, mockJobs } from '../data/mockData.js';
import { getCompany } from '../lib/api.js';

export default function CompanyProfile({ user }) {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    // Try API first, fall back to mock
    getCompany(id)
      .then(data => {
        if (!active) return;
        setCompany(data);
        setJobs(data.jobs || []);
        setStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        const mock = id ? mockCompanies[id] : null;
        if (mock) {
          setCompany(mock);
          setJobs(mockJobs.filter(j => j.companyId === id));
          setStatus('ready');
        } else {
          setStatus('error');
        }
      });
    return () => { active = false; };
  }, [id]);

  if (status === 'loading') return (
    <div className="flex items-center justify-center py-20 text-slate-400 gap-2">
      <Loader2 className="w-5 h-5 animate-spin" /> Loading company profile...
    </div>
  );

  if (status === 'error' || !company) return (
    <div className="flex flex-col items-center gap-4 py-20 text-center p-1">
      <div className="p-4 rounded-2xl bg-surface-700 border border-surface-600">
        <Building2 className="w-10 h-10 text-slate-500" />
      </div>
      <div>
        <h2 className="font-display text-xl font-bold text-white">Company Not Found</h2>
        <p className="text-slate-400 text-sm mt-1">This profile doesn't exist or was removed.</p>
      </div>
      <Link to="/jobs" className="btn-secondary text-sm mt-2">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>
    </div>
  );

  return (
    <div className="space-y-6 p-1 max-w-5xl mx-auto">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-fast group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-fast" /> Back to Jobs
      </Link>

      {/* Banner + Logo */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="card overflow-hidden">
        <div className="h-44 overflow-hidden relative">
          <img src={company.banner} alt={company.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-800/80 to-transparent" />
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-20 h-20 rounded-2xl bg-surface-700 border-2 border-surface-600 overflow-hidden flex-shrink-0 shadow-glow">
              <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 sm:pb-1">
              <h1 className="font-display text-2xl font-bold text-white">{company.name}</h1>
              <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{company.industry}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{company.location}</span>
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{company.size}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge bg-teal-500/10 border border-teal-500/20 text-teal-400">
                <CheckCircle className="w-3 h-3" /> Verified
              </span>
              <a href={company.website} target="_blank" rel="noreferrer"
                className="btn-secondary text-sm py-2">
                <Globe className="w-4 h-4" /> Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Mission + About */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="card p-5">
            <h2 className="font-semibold text-white mb-3">Mission</h2>
            <blockquote className="border-l-2 border-brand-500 pl-4 py-1 text-sm text-slate-300 italic leading-relaxed">
              "{company.mission}"
            </blockquote>
            <h2 className="font-semibold text-white mt-5 mb-3">About</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{company.description}</p>
          </motion.div>

          {/* Open gigs */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-white">Open Gigs ({jobs.length})</h2>
            </div>
            <div className="space-y-3">
              {jobs.map((job, i) => (
                <motion.div key={job.id || i}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }}
                  className="card-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{job.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{job.type} · {job.location}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-white">{job.salary}</span>
                    <Link to="/jobs" className="btn-primary text-xs py-2 px-4">
                      Apply <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ))}
              {!jobs.length && (
                <div className="card p-6 text-center">
                  <p className="text-sm text-slate-400">No open positions right now.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
          className="space-y-4">
          <div className="card p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">Quick Info</h2>
            {[
              { label: 'Industry', value: company.industry },
              { label: 'Size', value: company.size },
              { label: 'Location', value: company.location },
            ].map(r => (
              <div key={r.label} className="flex items-start justify-between gap-2 py-2 border-b border-surface-700 last:border-0">
                <span className="text-xs text-slate-500">{r.label}</span>
                <span className="text-xs text-slate-300 text-right">{r.value}</span>
              </div>
            ))}
            <a href={company.website} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 text-xs text-brand-400 hover:text-brand-300 transition-fast pt-1">
              <Globe className="w-3.5 h-3.5" /> {company.website.replace('https://', '')}
              <ExternalLink className="w-3 h-3 ml-auto" />
            </a>
          </div>

          {/* CTA */}
          <div className="card p-4 text-center"
            style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.15), rgba(251,191,36,0.05))' }}>
            <h3 className="font-semibold text-white text-sm mb-1">Work here?</h3>
            <p className="text-xs text-slate-400 mb-3">Claim this company page to manage your listing.</p>
            <Link to="/auth" className="btn-primary text-xs py-2 w-full justify-center">
              Claim Page
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
