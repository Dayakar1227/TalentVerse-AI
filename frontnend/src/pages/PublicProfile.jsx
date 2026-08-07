import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Mail, MapPin, MessageSquare, Send, Sparkles, Globe, Zap, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { getPublicPortfolioItems, getPublicUser, resolveAssetUrl } from '../lib/api.js';
import Logo from '../components/Logo.jsx';

const join = (arr, fb = '—') => arr?.length ? arr.join(', ') : fb;

export default function PublicProfile() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [status, setStatus] = useState('loading');
  const [chatMsg, setChatMsg] = useState('');
  const showChat = searchParams.get('chat') === '1';

  useEffect(() => {
    let active = true;
    Promise.all([getPublicUser(id), getPublicPortfolioItems(id)])
      .then(([u, p]) => { if (active) { setProfile(u); setPortfolio(p); setStatus('ready'); } })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [id]);

  if (status === 'loading') return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center">
      <div className="flex items-center gap-3 text-slate-400">
        <span className="w-5 h-5 border-2 border-surface-600 border-t-brand-400 rounded-full animate-spin" />
        Loading profile...
      </div>
    </div>
  );

  if (status === 'error' || !profile) return (
    <div className="min-h-screen bg-surface-900 p-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-brand-400 hover:text-brand-300 mb-8">
        <ArrowLeft className="w-4 h-4" /> Back to TalentVerse
      </Link>
      <div className="max-w-md mx-auto card p-8 text-center">
        <h1 className="font-display text-xl font-bold text-white mb-2">Profile not found</h1>
        <p className="text-slate-400 text-sm">This portfolio link may be private or removed.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-900 text-white">
      {/* Top nav */}
      <header className="border-b border-surface-700 bg-surface-800/80 backdrop-blur-xl px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Logo size="sm" />
          <Link to="/auth" className="btn-primary text-sm py-2">Join TalentVerse</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Back */}
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-fast">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        {/* Hero card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden">
          {/* Banner */}
          <div className="h-28 bg-gradient-to-r from-brand-900 via-surface-700 to-teal-900 relative">
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #9166ff 0%, transparent 50%), radial-gradient(circle at 70% 50%, #14b8a6 0%, transparent 50%)' }} />
          </div>
          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-col sm:flex-row sm:items-end gap-4">
              <img src={resolveAssetUrl(profile.avatar)} alt={profile.name}
                className="w-20 h-20 rounded-2xl object-cover border-3 border-surface-800 shadow-glow flex-shrink-0" style={{ border: '3px solid' }} />
              <div className="flex-1 min-w-0 sm:pb-1">
                <h1 className="font-display text-2xl font-bold text-white">{profile.name}</h1>
                <p className="text-sm text-slate-400 mt-0.5">{profile.bio || join(profile.roles, 'Creative professional')}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{profile.email}</span>
                  {profile.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{profile.location}</span>}
                  {profile.website && (
                    <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-brand-400 hover:text-brand-300">
                      <Globe className="w-3.5 h-3.5" /> Website <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {/* Trust score */}
                <div className="card px-4 py-3 text-center">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Zap className="w-3.5 h-3.5 text-gold-400" />
                    <span className="text-xs text-slate-400">Trust Score</span>
                  </div>
                  <p className="text-xl font-display font-bold text-gradient-brand">{profile.trustScore}%</p>
                  <p className="text-xs text-brand-400">{profile.trustScoreLevel}</p>
                </div>
                <Link to={`/profile/${profile.id}?chat=1`}
                  className="btn-primary text-sm py-2.5">
                  <MessageSquare className="w-4 h-4" /> Chat
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Left sidebar */}
          <div className="space-y-4">
            {/* Profile details */}
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
              className="card p-4 space-y-3">
              <h2 className="text-sm font-semibold text-white">Details</h2>
              {[
                { label: 'Gender', value: profile.gender || '—' },
                { label: 'DOB', value: profile.dateOfBirth || '—' },
                { label: 'Roles', value: join(profile.roles) },
                { label: 'Interested In', value: join(profile.interestedRoles) },
              ].map(d => (
                <div key={d.label} className="flex items-start justify-between gap-2">
                  <span className="text-xs text-slate-500 flex-shrink-0">{d.label}</span>
                  <span className="text-xs text-slate-300 text-right">{d.value}</span>
                </div>
              ))}
            </motion.div>

            {/* Chat widget */}
            {showChat && (
              <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                className="card p-4">
                <h2 className="text-sm font-semibold text-white mb-3">
                  Chat with {profile.name.split(' ')[0]}
                </h2>
                <div className="bg-surface-700 rounded-xl p-3 text-xs text-slate-400 mb-3 leading-relaxed">
                  Start a conversation about collaboration or availability.
                </div>
                <div className="flex gap-2">
                  <input value={chatMsg} onChange={e => setChatMsg(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && chatMsg.trim()) { window.location.hash = `/inbox/${profile.id}`; } }}
                    placeholder="Type a message..."
                    className="input text-xs flex-1 py-2" />
                  <button
                    onClick={() => { if (chatMsg.trim()) window.location.hash = `/inbox/${profile.id}`; }}
                    className="btn-primary text-xs py-2 px-3">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-1.5">Opens in your Inbox</p>
              </motion.div>
            )}
          </div>

          {/* Portfolio grid */}
          <div className="md:col-span-2">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-white">Portfolio</h2>
                <span className="text-xs text-slate-500">{portfolio.length} works</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {portfolio.length ? portfolio.map((item, i) => (
                  <motion.article key={item.id}
                    initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.08 }}
                    className="card-hover overflow-hidden">
                    {String(item.image_url).includes('.mp4')
                      ? <video src={resolveAssetUrl(item.image_url)} controls className="w-full h-44 object-cover" />
                      : <img src={resolveAssetUrl(item.image_url)} alt={item.title} className="w-full h-44 object-cover" />
                    }
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-white text-sm truncate">{item.title}</h3>
                        {item.verification_status === 'verified' && <CheckCircle className="w-4 h-4 text-teal-400 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{item.category}</p>
                      {item.description && <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{item.description}</p>}
                    </div>
                  </motion.article>
                )) : (
                  <div className="sm:col-span-2 flex flex-col items-center gap-3 py-12 text-center card rounded-xl">
                    <Sparkles className="w-8 h-8 text-slate-600" />
                    <p className="text-sm text-slate-400">No public portfolio uploads yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
