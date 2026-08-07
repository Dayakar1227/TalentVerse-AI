import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Send, Search, ArrowLeft, MessageSquare, Circle,
  CheckCheck, Loader2, Users, Phone, MoreVertical, Smile
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  getConversations, getMessages, sendMessage,
  createChatSocket, resolveAssetUrl, getPublicUser
} from '../lib/api.js';

function timeAgo(val) {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d)) return '';
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function Avatar({ src, name, size = 10, online = false }) {
  const cls = `w-${size} h-${size} rounded-full object-cover border border-surface-500 flex-shrink-0`;
  const fallback = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name || 'TV')}`;
  return (
    <div className="relative flex-shrink-0">
      <img src={src || fallback} alt={name} className={cls} style={{ width: size * 4, height: size * 4 }} />
      {online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-teal-400 rounded-full border-2 border-surface-800" />}
    </div>
  );
}

export default function InboxPage({ user }) {
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [convsLoading, setConvsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [activeUserId, setActiveUserId] = useState(paramUserId || null);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgsLoading, setMsgsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const wsRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // ── Load conversations ──────────────────────────────────────────────────────
  useEffect(() => {
    let active = true;
    getConversations()
      .then(d => { if (active) setConversations(d); })
      .catch(() => {})
      .finally(() => { if (active) setConvsLoading(false); });
    return () => { active = false; };
  }, []);

  // ── Open conversation ───────────────────────────────────────────────────────
  const openConversation = useCallback(async (uid) => {
    if (uid === activeUserId) return;
    setActiveUserId(uid);
    setMessages([]);
    setMsgsLoading(true);

    // Load other user's profile
    try {
      const u = await getPublicUser(uid);
      setActiveUser(u);
    } catch { setActiveUser(null); }

    // Load messages
    try {
      const msgs = await getMessages(uid, 50);
      setMessages(msgs);
    } catch { setMessages([]); }
    setMsgsLoading(false);

    navigate(`/inbox/${uid}`, { replace: true });
  }, [activeUserId, navigate]);

  // Open from URL param
  useEffect(() => {
    if (paramUserId && paramUserId !== activeUserId) {
      openConversation(paramUserId);
    }
  }, [paramUserId]); // eslint-disable-line

  // ── WebSocket ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeUserId) return;

    // Close previous socket
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }

    const ws = createChatSocket(activeUserId);
    wsRef.current = ws;

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'message') {
          setMessages(prev => {
            // Deduplicate by id
            if (prev.some(m => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
          // Update conversation preview
          setConversations(prev => prev.map(c =>
            c.other_user_id === activeUserId
              ? { ...c, last_message: msg.content, last_message_at: msg.created_at }
              : c
          ));
        }
      } catch { /* ignore parse errors */ }
    };

    ws.onerror = () => {}; // silent - REST fallback in use

    return () => { if (wsRef.current) { wsRef.current.close(); wsRef.current = null; } };
  }, [activeUserId]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send message ────────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e?.preventDefault();
    const content = input.trim();
    if (!content || !activeUserId || sending) return;

    setInput('');
    setSending(true);

    // Optimistic message
    const optimistic = {
      id: `opt-${Date.now()}`,
      from_id: String(user.id),
      to_id: activeUserId,
      content,
      created_at: new Date().toISOString(),
      read: false,
      optimistic: true,
    };

    // Try WebSocket first
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ content }));
      setMessages(prev => [...prev, optimistic]);
      setSending(false);
    } else {
      // Fallback to REST
      setMessages(prev => [...prev, optimistic]);
      try {
        const sent = await sendMessage(activeUserId, content);
        // Replace optimistic with real
        setMessages(prev => prev.map(m => m.id === optimistic.id ? sent : m));
        // Update conversation preview
        setConversations(prev => {
          const exists = prev.some(c => c.other_user_id === activeUserId);
          if (exists) {
            return prev.map(c => c.other_user_id === activeUserId
              ? { ...c, last_message: content, last_message_at: sent.created_at }
              : c
            );
          }
          // New conversation — prepend
          return [{
            other_user_id: activeUserId,
            other_user_name: activeUser?.name || 'User',
            other_user_avatar: activeUser?.avatar || '',
            other_user_role: activeUser?.role || '',
            last_message: content,
            last_message_at: sent.created_at,
            is_online: false,
          }, ...prev];
        });
      } catch (err) {
        // Remove optimistic on error
        setMessages(prev => prev.filter(m => m.id !== optimistic.id));
        setInput(content); // restore
      } finally {
        setSending(false);
      }
    }

    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const filteredConvs = conversations.filter(c =>
    c.other_user_name?.toLowerCase().includes(search.toLowerCase())
  );

  const myId = String(user.id);

  return (
    <div className="flex h-[calc(100vh-56px)] p-1 gap-0 overflow-hidden">
      {/* ── Sidebar: conversation list ─────────────────────────── */}
      <div className={`${activeUserId ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col flex-shrink-0 card rounded-2xl mr-4 overflow-hidden`}>
        {/* Header */}
        <div className="px-4 py-4 border-b border-surface-700">
          <h2 className="font-display font-bold text-white text-lg mb-3">Inbox</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..." className="input pl-9 py-2 text-xs" />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {convsLoading ? (
            <div className="flex items-center justify-center py-12 text-slate-500 text-sm gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading...
            </div>
          ) : filteredConvs.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 px-4 text-center">
              <MessageSquare className="w-10 h-10 text-slate-600" />
              <p className="text-sm text-slate-400">No conversations yet</p>
              <p className="text-xs text-slate-500">Visit someone's profile and click "Chat" to start</p>
            </div>
          ) : (
            filteredConvs.map(conv => (
              <button key={conv.other_user_id} onClick={() => openConversation(conv.other_user_id)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-700 transition-fast text-left ${
                  activeUserId === conv.other_user_id ? 'bg-surface-700 border-l-2 border-brand-500' : ''
                }`}>
                <Avatar src={conv.other_user_avatar} name={conv.other_user_name} size={10} online={conv.is_online} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white truncate">{conv.other_user_name}</p>
                    <span className="text-xs text-slate-500 flex-shrink-0 ml-1">{timeAgo(conv.last_message_at)}</span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{conv.last_message || 'Start a conversation'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Chat window ────────────────────────────────────────── */}
      <div className={`${activeUserId ? 'flex' : 'hidden md:flex'} flex-1 flex-col card rounded-2xl overflow-hidden`}>
        {!activeUserId ? (
          /* Empty state */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="p-5 rounded-2xl bg-surface-700 border border-surface-600">
              <MessageSquare className="w-10 h-10 text-slate-500" />
            </div>
            <div>
              <p className="font-semibold text-white text-lg">Select a conversation</p>
              <p className="text-sm text-slate-400 mt-1">Or go to someone's profile and click Chat</p>
            </div>
            <Link to="/feed" className="btn-primary text-sm py-2">
              <Users className="w-4 h-4" /> Browse Feed
            </Link>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-700">
              <button onClick={() => { setActiveUserId(null); navigate('/inbox'); }}
                className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-600 transition-fast">
                <ArrowLeft className="w-4 h-4" />
              </button>
              {activeUser && (
                <>
                  <Link to={`/profile/${activeUserId}`}>
                    <Avatar src={resolveAssetUrl(activeUser.avatar)} name={activeUser.name} size={10} online />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/profile/${activeUserId}`}>
                      <p className="font-semibold text-white text-sm hover:text-brand-300 transition-fast">{activeUser.name}</p>
                    </Link>
                    <p className="text-xs text-teal-400 flex items-center gap-1">
                      <Circle className="w-2 h-2 fill-current" /> Online
                    </p>
                  </div>
                  <Link to={`/profile/${activeUserId}`}
                    className="btn-ghost text-xs py-1.5 px-3">
                    View Profile
                  </Link>
                </>
              )}
              {!activeUser && (
                <div className="flex-1">
                  <div className="h-4 w-32 bg-surface-600 rounded animate-pulse" />
                </div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 scrollbar-hide">
              {msgsLoading ? (
                <div className="flex items-center justify-center h-full text-slate-500 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <div className="text-4xl">👋</div>
                  <p className="text-sm text-white font-semibold">Say hello to {activeUser?.name?.split(' ')[0] || 'them'}!</p>
                  <p className="text-xs text-slate-400">This is the start of your conversation.</p>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => {
                    const isMine = msg.from_id === myId;
                    const showAvatar = !isMine && (i === 0 || messages[i - 1]?.from_id !== msg.from_id);
                    return (
                      <motion.div key={msg.id || i}
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
                        {!isMine && (
                          <div style={{ width: 28, height: 28 }} className="flex-shrink-0">
                            {showAvatar && (
                              <img
                                src={resolveAssetUrl(activeUser?.avatar) || `https://api.dicebear.com/9.x/initials/svg?seed=${activeUser?.name}`}
                                className="w-7 h-7 rounded-full object-cover border border-surface-500"
                                alt={activeUser?.name}
                              />
                            )}
                          </div>
                        )}
                        <div className={`max-w-[70%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-brand-500 text-white rounded-br-sm'
                              : 'bg-surface-600 text-white rounded-bl-sm'
                          } ${msg.optimistic ? 'opacity-70' : ''}`}>
                            {msg.content}
                          </div>
                          <div className={`flex items-center gap-1 text-xs text-slate-600 px-1 ${isMine ? 'justify-end' : ''}`}>
                            <span>{timeAgo(msg.created_at)}</span>
                            {isMine && <CheckCheck className={`w-3 h-3 ${msg.read ? 'text-teal-400' : 'text-slate-600'}`} />}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  <div ref={bottomRef} />
                </>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend}
              className="flex items-end gap-2 px-4 py-3 border-t border-surface-700">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  placeholder={`Message ${activeUser?.name?.split(' ')[0] || ''}...`}
                  className="input text-sm resize-none py-2.5 pr-10 max-h-32"
                  style={{ lineHeight: '1.5' }}
                />
              </div>
              <button type="submit"
                disabled={!input.trim() || sending}
                className="btn-primary p-2.5 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
