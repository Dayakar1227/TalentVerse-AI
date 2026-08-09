import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';

import LandingPage       from './pages/LandingPage.jsx';
import AuthPage          from './pages/AuthPage.jsx';
import Dashboard         from './pages/Dashboard.jsx';
import FeedPage          from './pages/FeedPage.jsx';
import InboxPage         from './pages/InboxPage.jsx';
import GroupChatPage     from './pages/GroupChatPage.jsx';
import PortfolioUpload   from './pages/PortfolioUpload.jsx';
import JobsPage          from './pages/JobsPage.jsx';
import CompanyProfile    from './pages/CompanyProfile.jsx';
import CollaborationsPage from './pages/CollaborationsPage.jsx';
import PublicProfile     from './pages/PublicProfile.jsx';
import LearningPage      from './pages/LearningPage.jsx';
import SettingsPage      from './pages/SettingsPage.jsx';
import Navbar            from './components/Navbar.jsx';
import Sidebar           from './components/Sidebar.jsx';
import ProfileDetailsModal from './components/ProfileDetailsModal.jsx';
import EditProfileModal from './components/EditProfileModal.jsx';
import { clearToken, getCurrentUser, getToken } from './lib/api.js';

// ─── Animated route wrapper ───────────────────────────────────────────────────
function AnimatedRoutes({ user, handleLogin, handleLogout, isDarkMode, onToggleDarkMode, onOpenProfile, onEditProfile }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <motion.div
          key="auth-routes"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1"
        >
          <Routes location={location}>
            <Route path="/"     element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage onLogin={handleLogin} />} />
            <Route path="/profile/:id" element={<PublicProfile />} />
            <Route path="*"     element={<Navigate to="/" />} />
          </Routes>
        </motion.div>
      ) : (
        <div className="flex flex-1" key="app-main">
          <Sidebar user={user} onLogout={handleLogout} />
          <div className="flex-1 flex flex-col overflow-hidden bg-surface-900">
            <Navbar
              user={user}
              onOpenProfile={onOpenProfile}
              onEditProfile={onEditProfile}
              isDarkMode={isDarkMode}
              onToggleDarkMode={onToggleDarkMode}
            />
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Routes location={location}>
                    <Route path="/feed"           element={<FeedPage user={user} />} />
                    <Route path="/dashboard"      element={<Dashboard user={user} />} />
                    <Route path="/upload"         element={<PortfolioUpload user={user} />} />
                    <Route path="/inbox"          element={<InboxPage user={user} />} />
                    <Route path="/inbox/:userId"  element={<InboxPage user={user} />} />
                    <Route path="/groups"         element={<GroupChatPage user={user} />} />
                    <Route path="/groups/:groupId" element={<GroupChatPage user={user} />} />
                    <Route path="/jobs"           element={<JobsPage user={user} />} />
                    <Route path="/collaborations" element={<CollaborationsPage user={user} />} />
                    <Route path="/learning"       element={<LearningPage user={user} />} />
                    <Route path="/settings"       element={<SettingsPage user={user} isDarkMode={isDarkMode} onToggleDarkMode={onToggleDarkMode} onEditProfile={() => setIsEditProfileOpen(true)} onLogout={handleLogout} />} />
                    <Route path="/company/:id"    element={<CompanyProfile user={user} />} />
                    <Route path="/profile/:id"    element={<PublicProfile />} />
                    <Route path="*"               element={<Navigate to="/feed" />} />
                  </Routes>
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('talentverse_theme') === 'dark');
  const [themeMotionKey, setThemeMotionKey] = useState(0);
  const [isThemeAnimating, setIsThemeAnimating] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('talentverse_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      localStorage.removeItem('talentverse_user');

      if (!getToken()) {
        setIsRestoringSession(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        if (active) setUser(currentUser);
      } catch {
        clearToken();
        if (active) setUser(null);
      } finally {
        if (active) setIsRestoringSession(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = (u) => {
    setUser(u);
  };

  const handleLogout = () => {
    setUser(null);
    setIsProfileOpen(false);
    setIsEditProfileOpen(false);
    clearToken();
  };

  const handleToggleDarkMode = () => {
    setThemeMotionKey((value) => value + 1);
    setIsThemeAnimating(true);
    setIsDarkMode((value) => !value);
    window.setTimeout(() => setIsThemeAnimating(false), 1200);
  };

  if (isRestoringSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-900 text-slate-400">
        <div className="flex items-center gap-3">
          <span className="w-5 h-5 border-2 border-surface-600 border-t-brand-400 rounded-full animate-spin" />
          Loading TalentVerse...
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className={`min-h-screen overflow-hidden bg-surface-900 ${isDarkMode ? 'text-white' : 'text-slate-900'}`} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }}>
        <AnimatePresence>
          {isThemeAnimating && (
            <motion.div
              key={isDarkMode ? 'theme-wash-dark' : 'theme-wash-light'}
              initial={{ scale: 0, opacity: 0.78 }}
              animate={{ scale: 3.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-none fixed right-6 top-4 z-[80] h-44 w-44 rounded-full blur-2xl ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}
            />
          )}
        </AnimatePresence>
        <motion.div
          key={themeMotionKey}
          initial={{ scale: 0.94, opacity: 0.9, filter: 'blur(1.5px)' }}
          animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen flex flex-col origin-center"
          style={{ colorScheme: isDarkMode ? 'dark' : 'light' }}
        >
          <AnimatedRoutes
            user={user}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
            isDarkMode={isDarkMode}
            onToggleDarkMode={handleToggleDarkMode}
            onOpenProfile={() => setIsProfileOpen(true)}
            onEditProfile={() => setIsEditProfileOpen(true)}
          />
        </motion.div>
        <AnimatePresence>
          {isProfileOpen && <ProfileDetailsModal user={user} onClose={() => setIsProfileOpen(false)} />}
          {isEditProfileOpen && (
            <EditProfileModal
              user={user}
              onClose={() => setIsEditProfileOpen(false)}
              onUserUpdate={setUser}
            />
          )}
        </AnimatePresence>
      </div>
    </Router>
  );
}
