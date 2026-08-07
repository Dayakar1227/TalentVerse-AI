import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Upload, Briefcase, Users,
  BookOpen, Settings, LogOut, ChevronLeft, ChevronRight,
  Zap, Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo.jsx';

const navItems = [
  { icon: Home,            label: 'Feed',           path: '/feed',           color: 'text-gold-400' },
  { icon: LayoutDashboard, label: 'Dashboard',      path: '/dashboard',      color: 'text-brand-400' },
  { icon: Upload,          label: 'My Reel',        path: '/upload',         color: 'text-violet-400' },
  { icon: Briefcase,       label: 'Castings & Jobs', path: '/jobs',          color: 'text-blue-400' },
  { icon: Users,           label: 'Collaborations', path: '/collaborations', color: 'text-teal-400' },
  { icon: BookOpen,        label: 'Learn Craft',    path: '/learning',       color: 'text-gold-400' },
  { icon: Settings,        label: 'Settings',       path: '/settings',       color: 'text-slate-400' },
];

export default function Sidebar({ user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 220 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col h-screen sticky top-0 z-20 bg-surface-800 border-r border-surface-700 overflow-hidden flex-shrink-0"
    >
      {/* Logo area */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-surface-700">
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Logo size="sm" />
            </motion.div>
          ) : (
            <motion.div key="icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Logo size="sm" iconOnly />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setCollapsed(v => !v)}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-surface-600 transition-fast ml-1 flex-shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </motion.button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <NavLink
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'nav-item-active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-white'}`} style={{ width: 18, height: 18 }} />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          className="overflow-hidden whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </NavLink>
            </motion.div>
          );
        })}
      </nav>

      {/* Trust score + user */}
      <div className="px-2 py-4 border-t border-surface-700 space-y-2">
        {/* Trust score card */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mx-1 rounded-xl bg-gradient-to-br from-brand-500/20 to-gold-500/10 border border-brand-500/20 p-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-3.5 h-3.5 text-gold-400" />
                <span className="text-xs text-slate-400 font-medium">Trust Score</span>
              </div>
              <div className="flex items-end justify-between mb-1.5">
                <span className="text-lg font-bold text-white font-display">{user.trustScore}%</span>
                <span className="text-xs text-brand-400 font-semibold">{user.trustScoreLevel}</span>
              </div>
              <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${user.trustScore}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-brand-500 to-gold-400 rounded-full"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User row */}
        <div className={`flex items-center gap-2.5 px-2 py-2 rounded-xl ${collapsed ? 'justify-center' : ''}`}>
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-full object-cover border border-surface-500 flex-shrink-0"
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden min-w-0"
              >
                <p className="text-sm font-semibold text-white truncate">{user.name.split(' ')[0]}</p>
                <p className="text-xs text-slate-500 truncate">{user.role}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className={`nav-item w-full text-slate-500 hover:text-red-400 hover:bg-red-500/10 ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <LogOut style={{ width: 18, height: 18 }} className="flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden whitespace-nowrap"
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
