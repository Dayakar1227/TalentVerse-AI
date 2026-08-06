import React from 'react';
import { X, Mail, Calendar, UserRound, Briefcase, Sparkles, MapPin, Globe, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { resolveAssetUrl } from '../lib/api.js';

const fmt = v => Array.isArray(v) ? (v.length ? v.join(', ') : '—') : (v || '—');
const fmtRole = v => String(v || '').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

function Row({ icon: Icon, label, value, accent = false }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-700 border border-surface-600">
      <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${accent ? 'bg-brand-500/15' : 'bg-surface-600'}`}>
        <Icon className={`w-3.5 h-3.5 ${accent ? 'text-brand-400' : 'text-slate-400'}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm text-white font-medium mt-0.5 break-words">{value}</p>
      </div>
    </div>
  );
}

export default function ProfileDetailsModal({ user, onClose }) {
  if (!user) return null;
  const roles = user.roles?.length ? user.roles.map(fmtRole) : [fmtRole(user.role)];
  const interestedRoles = user.interestedRoles?.length ? user.interestedRoles : (user.skills || []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg bg-surface-800 border border-surface-600 rounded-2xl shadow-glow overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-surface-700">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img src={resolveAssetUrl(user.avatar)} alt={user.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-surface-500" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-teal-400 rounded-full border-2 border-surface-800" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg leading-tight">{user.name}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{user.bio || user.location || 'TalentVerse member'}</p>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-600 transition-fast">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Trust score bar */}
        <div className="px-5 py-3 border-b border-surface-700 flex items-center gap-3">
          <Zap className="w-4 h-4 text-gold-400 flex-shrink-0" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Trust Score</span>
              <span className="text-xs font-bold text-gold-400">{user.trustScore}% — {user.trustScoreLevel}</span>
            </div>
            <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-brand-500 to-gold-400 rounded-full" style={{ width: `${user.trustScore}%` }} />
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
          <Row icon={UserRound} label="Name" value={fmt(user.name)} accent />
          <Row icon={Mail} label="Email" value={fmt(user.email)} />
          <Row icon={UserRound} label="Gender" value={fmt(user.gender)} />
          <Row icon={Calendar} label="Date of Birth" value={fmt(user.dateOfBirth)} />
          {user.location && <Row icon={MapPin} label="Location" value={fmt(user.location)} />}
          {user.website && <Row icon={Globe} label="Website" value={fmt(user.website)} />}
          <Row icon={Briefcase} label="Roles" value={fmt(roles)} accent />
          <Row icon={Sparkles} label="Interested Roles" value={fmt(interestedRoles)} />
        </div>
      </motion.div>
    </div>
  );
}
