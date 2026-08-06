import React, { useState } from 'react';
import { Bell, Download, Eye, Lock, Mail, Shield, Trash2, Sun, Moon, Settings, User, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { resolveAssetUrl } from '../lib/api.js';

const Toggle = ({ on, onChange }) => (
  <button onClick={onChange}
    className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${on ? 'bg-brand-500' : 'bg-surface-500'}`}>
    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

export default function SettingsPage({ user, isDarkMode, onToggleDarkMode }) {
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('talentverse_settings') || '{}'); } catch { return {}; }
  });

  const defaults = { emailUpdates: true, pushNotifications: true, publicPortfolio: true, showTrustScore: true, connectionsOnly: false };
  const get = key => settings[key] ?? defaults[key];

  const update = key => {
    setSettings(s => {
      const n = { ...s, [key]: !get(key) };
      localStorage.setItem('talentverse_settings', JSON.stringify(n));
      return n;
    });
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
      {/* Header */}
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
        <button className="btn-secondary text-sm py-2 hidden sm:flex">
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

      {/* Danger zone */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button className="btn-secondary justify-center py-3 text-sm">
          <Download className="w-4 h-4" /> Export Data
        </button>
        <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/15 transition-fast">
          <Trash2 className="w-4 h-4" /> Delete Account
        </button>
      </motion.div>
    </div>
  );
}
