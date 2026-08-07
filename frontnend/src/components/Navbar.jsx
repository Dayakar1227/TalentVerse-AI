import React, { useEffect, useRef, useState } from 'react';
import { Bell, Search, UserPen, Sun, Moon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import NotificationsPanel from './NotificationsPanel.jsx';
import { getNotifications, resolveAssetUrl, searchUsers } from '../lib/api.js';

export default function Navbar({ user, onOpenProfile, onEditProfile, isDarkMode, onToggleDarkMode }) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((data) => { if (active) setUnreadCount(data.unread_count || 0); })
      .catch(() => { if (active) setUnreadCount(0); });
    return () => { active = false; };
  }, [user.id]);

  // Live search
  useEffect(() => {
    if (!searchValue.trim() || searchValue.length < 2) { setSearchResults([]); return; }
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchUsers(searchValue)
        .then(data => { if (active) setSearchResults(data || []); })
        .catch(() => { if (active) setSearchResults([]); })
        .finally(() => { if (active) setSearching(false); });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [searchValue]);

  const closeSearch = () => { setSearchOpen(false); setSearchValue(''); setSearchResults([]); };

  const handleResultClick = (userId) => {
    closeSearch();
    navigate(`/profile/${userId}`);
  };

  return (
    <header className="h-14 bg-surface-800/80 backdrop-blur-xl border-b border-surface-700 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10">

      {/* Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md relative">
        <AnimatePresence mode="wait">
          {searchOpen ? (
            <motion.div key="search-open" initial={{ opacity: 0, width: 120 }} animate={{ opacity: 1, width: '100%' }} exit={{ opacity: 0, width: 120 }}
              className="relative flex items-center w-full">
              <Search className="absolute left-3 w-4 h-4 text-slate-500" />
              <input autoFocus type="text" value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder="Search talents by name, craft, city..."
                className="input pl-9 pr-9 py-2 text-sm h-9" />
              <button onClick={closeSearch} className="absolute right-2.5 text-slate-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>

              {/* Results dropdown */}
              <AnimatePresence>
                {(searchResults.length > 0 || (searching && searchValue.length >= 2)) && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                    className="absolute top-11 left-0 right-0 bg-surface-800 border border-surface-600 rounded-xl shadow-glow overflow-hidden z-50">
                    {searching && <div className="px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                      <span className="w-3 h-3 border border-surface-500 border-t-brand-400 rounded-full animate-spin" />
                      Searching...
                    </div>}
                    {searchResults.map(u => (
                      <button key={u.id} onClick={() => handleResultClick(u.id)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-700 transition-fast text-left">
                        <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full object-cover border border-surface-500 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{u.name}</p>
                          <p className="text-xs text-slate-500 truncate">{u.roles?.join(', ') || u.role}</p>
                        </div>
                        {u.location && <span className="text-xs text-slate-600 flex-shrink-0 ml-auto">{u.location}</span>}
                      </button>
                    ))}
                    {!searching && searchResults.length === 0 && searchValue.length >= 2 && (
                      <div className="px-4 py-3 text-xs text-slate-400">No talents found for "{searchValue}"</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.button key="search-closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-700 border border-surface-600 text-slate-400 hover:text-white hover:border-surface-500 transition-fast text-sm">
              <Search className="w-4 h-4" />
              <span className="hidden sm:block">Search talents...</span>
              <kbd className="hidden sm:block text-xs bg-surface-600 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Dark mode toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={onToggleDarkMode}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-600 transition-fast"
          aria-label="Toggle theme"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={isDarkMode ? 'sun' : 'moon'}
              initial={{ scale: 0.5, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.5, opacity: 0, rotate: 30 }}
              transition={{ duration: 0.2 }}
              className="block"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" style={{width:18,height:18}} /> : <Moon className="w-4.5 h-4.5" style={{width:18,height:18}} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setIsNotificationsOpen(v => !v)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-600 transition-fast relative"
            aria-label="Notifications"
          >
            <Bell style={{width:18,height:18}} />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute top-1 right-1 min-w-4 h-4 bg-brand-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center px-1 leading-none"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
          </motion.button>
          <NotificationsPanel isOpen={isNotificationsOpen} onUnreadChange={setUnreadCount} />
        </div>

        <div className="w-px h-6 bg-surface-600 mx-1" />

        {/* Edit profile button */}
        <button
          onClick={onEditProfile}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-surface-600 transition-fast font-medium"
        >
          <UserPen style={{width:15,height:15}} />
          <span>Edit</span>
        </button>

        {/* Avatar */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          onClick={onOpenProfile}
          className="flex items-center gap-2.5 pl-1 pr-1 py-1 rounded-xl hover:bg-surface-600 transition-fast"
        >
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-white leading-tight">{user.name.split(' ')[0]}</p>
            <p className="text-xs text-slate-500 leading-tight">{user.trustScoreLevel}</p>
          </div>
          <div className="relative">
            <img
              src={resolveAssetUrl(user.avatar)}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border-2 border-brand-500/30"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-teal-400 rounded-full border-2 border-surface-800" />
          </div>
        </motion.button>
      </div>
    </header>
  );
}
