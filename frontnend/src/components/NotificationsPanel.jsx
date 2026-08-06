import React, { useEffect, useState } from 'react';
import { Bell, Briefcase, CheckCheck, Image, UserRound, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getNotifications, markNotificationsRead } from '../lib/api.js';

const typeIcon = { profile: UserRound, portfolio: Image, jobs: Briefcase };

export default function NotificationsPanel({ isOpen, onUnreadChange }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsLoading(true);
    setError('');
    getNotifications()
      .then(d => { if (active) { setItems(d.items || []); onUnreadChange(d.unread_count || 0); } })
      .catch(e => { if (active) setError(e.message || 'Could not load notifications.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [isOpen, onUnreadChange]);

  const handleMarkRead = async () => {
    try {
      await markNotificationsRead();
      setItems(c => c.map(i => ({ ...i, is_read: true })));
      onUnreadChange(0);
    } catch (e) { setError(e.message); }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-12 z-50 w-80 bg-surface-800 border border-surface-600 rounded-2xl shadow-glow overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-700">
        <h3 className="font-semibold text-white text-sm">Notifications</h3>
        <button onClick={handleMarkRead}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-fast px-2 py-1 rounded-lg hover:bg-surface-600">
          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
        </button>
      </div>

      {/* Body */}
      <div className="max-h-80 overflow-y-auto scrollbar-hide">
        {isLoading && (
          <div className="flex items-center justify-center py-8 text-slate-500 text-sm">
            <span className="w-4 h-4 border-2 border-surface-500 border-t-brand-400 rounded-full animate-spin mr-2" />
            Loading...
          </div>
        )}
        {error && (
          <div className="m-3 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">{error}</div>
        )}
        {!isLoading && !error && !items.length && (
          <div className="flex flex-col items-center gap-2 py-10 text-center px-4">
            <Bell className="w-8 h-8 text-slate-600" />
            <p className="text-sm text-slate-400">You're all caught up!</p>
          </div>
        )}
        {!isLoading && !error && items.map(item => {
          const Icon = typeIcon[item.type] || Bell;
          return (
            <div key={item.id}
              className={`flex gap-3 px-4 py-3 border-b border-surface-700 last:border-0 transition-fast ${
                item.is_read ? '' : 'bg-brand-500/5'
              }`}>
              <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${item.is_read ? 'bg-surface-600' : 'bg-brand-500/15 border border-brand-500/20'}`}>
                <Icon className={`w-3.5 h-3.5 ${item.is_read ? 'text-slate-500' : 'text-brand-400'}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-start gap-1.5">
                  <p className="text-xs font-semibold text-white leading-snug">{item.title}</p>
                  {!item.is_read && <span className="w-1.5 h-1.5 rounded-full bg-brand-400 flex-shrink-0 mt-1" />}
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
