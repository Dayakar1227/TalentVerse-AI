import React, { useState } from 'react';
import { Bell, Download, Eye, Lock, Mail, Shield, Trash2, Sun, Moon, Settings, User, AlertTriangle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { resolveAssetUrl, deleteAccount, clearToken } from '../lib/api.js';
import { useNavigate } from 'react-router-dom';

const Toggle = ({ on, onChange }) => (
  <button onClick={onChange}
    className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${on ? 'bg-brand-500' : 'bg-surface-500'}`}>
    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

export default function SettingsPage({ user, isDarkMode, onToggleDarkMode, onEditProfile, onLogout }) {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('talentverse_settings') || '{}'); } catch { return {}; }
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [exportDone, setExportDone] = useState(false);

  const defaults = { emailUpdates: true, pushNotifications: true, publicPortfolio: true, showTrustScore: true, connectionsOnly: false };
  const get = key => settings[key] ?? defaults[key];

  const update = key => {
    setSettings(s => {
      const n = { ...s, [key]: !get(key) };
      localStorage.setItem('talentverse_settings', JSON.stringify(n));
      return n;
    });
  };

  const handleExport = () => {
    const data = {
      name: user.name, email: user.email, role: user.role,
      trustScore: user.trustScore, trustScoreLevel: user.trustScoreLevel,
      roles: user.roles, interestedRoles: user.interestedRoles,
      bio: user.bio, location: user.location, website: user.website,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `talentverse-profile-${user.name?.replace(/\s+/g,'-')}.json`;
    a.click(); URL.revokeObjectURL(url);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 3000);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true); setDeleteError('');
    try {
      await deleteAccount();
      clearToken();
      if (onLogout) onLogout();
      else { navigate('/'); window.location.reload(); }
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account. Please try again.');
      setDeleting(false);
    }
  };

  const groups = [
    {
      title: 'Notifications', icon: Bell,
      items: [
        { key: 'emailUpdates', icon: Mail, label: 'Email updates', desc: 'Product updates and portfolio activity' },
        { key: 'pushNotifications', icon: Bell, label: 'Push notifications', desc: 'Jobs, collaborations, and messages' },
      ],
    },
    {
      title: 'Privacy', icon: Shield,
      items: [
        { key: 'publicPortfolio', icon: Eye, label: 'Public portfolio', desc: 'Anyone with your link can view your profile' },
        { key: 'showTrustScore', icon: Shield, label: 'Show trust score', desc: 'Display your score on public profile' },
        { key: 'connectionsOnly', icon: Lock, label: 'Connections only', desc: 'Only connections can message you' },
      ],
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5 p-1">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <Settings className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Preferences</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Settings</h1>
      </motion.div>

      {/* User card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="card p-5 flex items-center gap-4">
        <img src={resolveAssetUrl(user.avatar)} alt={user.name}
          className="w-14 h-14 rounded-2xl object-cover border-2 border-surface-500" />
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-white">{user.name}</h2>
          <p className="text-sm text-slate-400">{user.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="badge bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs">{user.trustScoreLevel}</span>
            <span className="text-xs text-slate-500">Trust: {user.trustScore}%</span>
          </div>
        </div>
        <button onClick={onEditProfile} className="btn-secondary text-sm py-2 hidden sm:flex">
          <User className="w-4 h-4" /> Edit Profile
        </button>
      </motion.div>

      {/* Appearance */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="card p-5">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Sun className="w-4 h-4 text-gold-400" /> Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white font-medium">Theme</p>
            <p className="text-xs text-slate-400 mt-0.5">{isDarkMode ? 'Dark mode active' : 'Light mode active'}</p>
          </div>
          <div className="flex items-center gap-3">
            <Sun className="w-4 h-4 text-slate-500" />
            <Toggle on={isDarkMode} onChange={onToggleDarkMode} />
            <Moon className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      </motion.div>

      {/* Setting groups */}
      {groups.map((group, gi) => {
        const GroupIcon = group.icon;
        return (
          <motion.div key={group.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + gi * 0.05 }}
            className="card p-5">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <GroupIcon className="w-4 h-4 text-slate-400" /> {group.title}
            </h2>
            <div className="space-y-1">
              {group.items.map((item, ii) => {
                const ItemIcon = item.icon;
                return (
                  <div key={item.key}
                    className={`flex items-center justify-between py-3 ${ii < group.items.length - 1 ? 'border-b border-surface-700' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-surface-600">
                        <ItemIcon className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{item.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <Toggle on={get(item.key)} onChange={() => update(item.key)} />
                  </div>
                );
              })}
            </div>
          </motion.div>
        );
      })}

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button onClick={handleExport}
          className="btn-secondary justify-center py-3 text-sm">
          {exportDone
            ? <><CheckCircle className="w-4 h-4 text-teal-400" /> Exported!</>
            : <><Download className="w-4 h-4" /> Export Profile Data</>
          }
        </button>
        <button onClick={() => setShowDeleteConfirm(true)}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/15 transition-fast">
          <Trash2 className="w-4 h-4" /> Delete Account
        </button>
      </motion.div>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-sm bg-surface-800 border border-red-500/20 rounded-2xl shadow-glow p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-500/10"><AlertTriangle className="w-6 h-6 text-red-400" /></div>
                <div>
                  <h3 className="font-bold text-white">Delete Account?</h3>
                  <p className="text-xs text-slate-400 mt-0.5">This permanently deletes all your data.</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Your portfolio, collaborations, messages, and profile will be <strong className="text-red-400">permanently deleted</strong>. This cannot be undone.
              </p>
              {deleteError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-xs text-red-400">{deleteError}</div>
              )}
              <div className="flex gap-3">
                <button onClick={() => { setShowDeleteConfirm(false); setDeleteError(''); }}
                  className="btn-ghost flex-1 justify-center text-sm">Cancel</button>
                <button onClick={handleDeleteAccount} disabled={deleting}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-fast disabled:opacity-50">
                  {deleting ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Deleting...</>
                           : <><Trash2 className="w-4 h-4" />Delete Forever</>}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
