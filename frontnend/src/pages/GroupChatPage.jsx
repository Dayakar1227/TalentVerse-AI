import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Send, ArrowLeft, Users, Loader2, Plus,
  Circle, CheckCheck, Hash, Crown, UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  getGroups, getGroup, getGroupMessages, sendGroupMessage,
  createGroupSocket, createGroup, resolveAssetUrl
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

function MemberAvatar({ member, size = 8 }) {
  const px = size * 4;
  return (
    <div className="relative flex-shrink-0" title={member.name}>
      <img
        src={member.avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(member.name || 'TV')}`}
        alt={member.name}
        className="rounded-full object-cover border border-surface-500"
        style={{ width: px, height: px }}
      />
      {member.is_online && (
        <span className="absolute bottom-0 right-0 w-2 h-2 bg-teal-400 rounded-full border border-surface-800" />
      )}
    </div>
  );
}

export default function GroupChatPage({ user }) {
  const { groupId: paramGroupId } = useParams();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState(paramGroupId || null);
  const [activeGroup, setActiveGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgsLoading, setMsgsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);
  const [systemMsgs, setSystemMsgs] = useState([]);

  const wsRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // ── Load groups ─────────────────────────────────────────────────────────────
  const reloadGroups = useCallback(() => {
    setGroupsLoading(true);
    getGroups()
      .then(d => setGroups(d || []))
      .catch(() => {})
      .finally(() => setGroupsLoading(false));
  }, []);

  useEffect(() => { reloadGroups(); }, [reloadGroups]);

  // ── Open group ──────────────────────────────────────────────────────────────
  const openGroup = useCallback(async (gid) => {
    if (gid === activeGroupId) return;
    setActiveGroupId(gid);
    setMessages([]);
    setSystemMsgs([]);
    setMsgsLoading(true);
    try {
      const [g, msgs] = await Promise.all([getGroup(gid), getGroupMessages(gid, 50)]);
      setActiveGroup(g);
      setMessages(msgs);
    } catch { setActiveGroup(null); setMessages([]); }
    setMsgsLoading(false);
    navigate(`/groups/${gid}`, { replace: true });
  }, [activeGroupId, navigate]);

  useEffect(() => {
    if (paramGroupId && paramGroupId !== activeGroupId) openGroup(paramGroupId);
  }, [paramGroupId]); // eslint-disable-line

  // ── WebSocket ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeGroupId) return;
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }
    const ws = createGroupSocket(activeGroupId);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'message') {
          setMessages(prev => prev.some(m => m.id === data.id) ? prev : [...prev, data]);
          setGroups(prev => prev.map(g =>
            g.id === activeGroupId ? { ...g, last_message: data.content, last_message_at: data.created_at } : g
          ));
        } else if (data.type === 'user_joined' || data.type === 'user_left') {
          setSystemMsgs(prev => [...prev, { ...data, ts: new Date().toISOString() }]);
        }
      } catch { /* ignore */ }
    };
    return () => { if (wsRef.current) { wsRef.current.close(); wsRef.current = null; } };
  }, [activeGroupId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, systemMsgs]);

  // ── Send message ────────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e?.preventDefault();
    const content = input.trim();
    if (!content || !activeGroupId || sending) return;
    setInput('');
    setSending(true);
    const optimistic = {
      id: `opt-${Date.now()}`,
      group_id: activeGroupId,
      from_id: String(user.id),
      sender_name: user.name,
      sender_avatar: user.avatar,
      content,
      created_at: new Date().toISOString(),
      optimistic: true,
    };
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ content }));
      setMessages(prev => [...prev, optimistic]);
      setSending(false);
    } else {
      setMessages(prev => [...prev, optimistic]);
      try {
        const sent = await sendGroupMessage(activeGroupId, content);
        setMessages(prev => prev.map(m => m.id === optimistic.id ? sent : m));
        setGroups(prev => prev.map(g =>
          g.id === activeGroupId ? { ...g, last_message: content, last_message_at: sent.created_at } : g
        ));
      } catch { setMessages(prev => prev.filter(m => m.id !== optimistic.id)); setInput(content); }
      finally { setSending(false); }
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  // ── Create group ────────────────────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim()) return;
    setCreating(true);
    try {
      const g = await createGroup({ name: createForm.name, description: createForm.description });
      setGroups(prev => [g, ...prev]);
      setShowCreate(false);
      setCreateForm({ name: '', description: '' });
      openGroup(g.id);
    } catch { /* ignore */ }
    finally { setCreating(false); }
  };

  const myId = String(user.id);

  // Combine real messages + system events sorted by time
  const allMessages = [...messages, ...systemMsgs.map(s => ({ ...s, system: true }))]
    .sort((a, b) => new Date(a.created_at || a.ts) - new Date(b.created_at || b.ts));

  return (
    <div className="flex h-[calc(100vh-56px)] p-1 gap-0 overflow-hidden">
      {/* ── Groups sidebar ─────────────────────────────────────── */}
      <div className={`${activeGroupId ? 'hidden md:flex' : 'flex'} w-full md:w-72 flex-col flex-shrink-0 card rounded-2xl mr-4 overflow-hidden`}>
        <div className="px-4 py-4 border-b border-surface-700 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-white text-base">Groups</h2>
            <p className="text-xs text-slate-500 mt-0.5">Your collaboration rooms</p>
          </div>
          <button onClick={() => setShowCreate(true)}
            className="btn-primary text-xs py-1.5 px-3">
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {groupsLoading ? (
            <div className="flex items-center justify-center py-10 text-slate-500 gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading...
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 px-4 text-center">
              <Hash className="w-8 h-8 text-slate-600" />
              <p className="text-sm text-slate-400">No groups yet</p>
              <p className="text-xs text-slate-500">Create a group for your project crew</p>
              <button onClick={() => setShowCreate(true)} className="btn-primary text-xs py-1.5 px-4 mt-1">
                <Plus className="w-3.5 h-3.5" /> Create Group
              </button>
            </div>
          ) : groups.map(g => (
            <button key={g.id} onClick={() => openGroup(g.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-700 transition-fast text-left ${activeGroupId === g.id ? 'bg-surface-700 border-l-2 border-brand-500' : ''}`}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/30 to-teal-500/20 border border-surface-500 flex items-center justify-center flex-shrink-0">
                <Hash className="w-4 h-4 text-brand-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white truncate">{g.name}</p>
                  <span className="text-xs text-slate-500 flex-shrink-0 ml-1">{timeAgo(g.last_message_at)}</span>
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {g.last_message || `${g.member_count || 0} members`}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Chat window ────────────────────────────────────────── */}
      <div className={`${activeGroupId ? 'flex' : 'hidden md:flex'} flex-1 flex-col card rounded-2xl overflow-hidden`}>
        {!activeGroupId ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="p-5 rounded-2xl bg-surface-700 border border-surface-600">
              <Users className="w-10 h-10 text-slate-500" />
            </div>
            <div>
              <p className="font-semibold text-white text-lg">Select a group</p>
              <p className="text-sm text-slate-400 mt-1">Or create a new group for your film project crew</p>
            </div>
            <button onClick={() => setShowCreate(true)} className="btn-primary text-sm py-2">
              <Plus className="w-4 h-4" /> Create Project Group
            </button>
          </div>
        ) : (
          <>
            {/* Group header */}
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-surface-700">
              <button onClick={() => { setActiveGroupId(null); navigate('/groups'); }}
                className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-600 transition-fast">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500/30 to-teal-500/20 border border-surface-500 flex items-center justify-center flex-shrink-0">
                <Hash className="w-4 h-4 text-brand-400" />
              </div>
              {activeGroup ? (
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">{activeGroup.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex -space-x-1">
                      {(activeGroup.members || []).slice(0, 4).map(m => (
                        <MemberAvatar key={m.id} member={m} size={5} />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400">{activeGroup.member_count} members</span>
                    {activeGroup.online_count > 0 && (
                      <span className="text-xs text-teal-400 flex items-center gap-1">
                        <Circle className="w-1.5 h-1.5 fill-current" /> {activeGroup.online_count} online
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex-1"><div className="h-4 w-32 bg-surface-600 rounded animate-pulse" /></div>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 scrollbar-hide">
              {msgsLoading ? (
                <div className="flex items-center justify-center h-full text-slate-500 text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading messages...
                </div>
              ) : allMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <div className="text-4xl">🎬</div>
                  <p className="text-sm text-white font-semibold">Project group ready!</p>
                  <p className="text-xs text-slate-400">Start the conversation with your crew.</p>
                </div>
              ) : allMessages.map((msg, i) => {
                // System message
                if (msg.system) return (
                  <div key={`sys-${i}`} className="flex justify-center">
                    <span className="text-xs text-slate-500 bg-surface-700 px-3 py-1 rounded-full">
                      {msg.type === 'user_joined' ? `${msg.user_name} joined` : `${msg.user_name} left`}
                    </span>
                  </div>
                );

                const isMine = msg.from_id === myId;
                const showSender = !isMine && (i === 0 || allMessages[i - 1]?.from_id !== msg.from_id || allMessages[i - 1]?.system);

                return (
                  <motion.div key={msg.id || i}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    {!isMine && (
                      <div style={{ width: 28, height: 28 }} className="flex-shrink-0 mb-1">
                        {showSender && (
                          <img
                            src={msg.sender_avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(msg.sender_name || 'TV')}`}
                            className="w-7 h-7 rounded-full object-cover border border-surface-500"
                            alt={msg.sender_name}
                          />
                        )}
                      </div>
                    )}
                    <div className={`max-w-[65%] flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                      {showSender && !isMine && (
                        <span className="text-xs text-brand-400 font-semibold px-1">{msg.sender_name}</span>
                      )}
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMine ? 'bg-brand-500 text-white rounded-br-sm' : 'bg-surface-600 text-white rounded-bl-sm'
                      } ${msg.optimistic ? 'opacity-70' : ''}`}>
                        {msg.content}
                      </div>
                      <span className="text-xs text-slate-600 px-1">{timeAgo(msg.created_at)}</span>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="flex items-end gap-2 px-4 py-3 border-t border-surface-700">
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                rows={1} placeholder={`Message #${activeGroup?.name || 'group'}...`}
                className="input text-sm resize-none py-2.5 flex-1 max-h-28" style={{ lineHeight: '1.5' }} />
              <button type="submit" disabled={!input.trim() || sending}
                className="btn-primary p-2.5 flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}
      </div>

      {/* ── Create Group Modal ──────────────────────────────────── */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.form onSubmit={handleCreate}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md bg-surface-800 border border-surface-600 rounded-2xl shadow-glow p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-white text-lg">Create Project Group</h2>
                <p className="text-xs text-slate-400 mt-0.5">Create a chat room for your film crew or project team</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Group Name *</label>
                <input value={createForm.name} onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Short Film: The Tea Stall" required className="input text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">Description</label>
                <textarea value={createForm.description} onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What is this group for?" rows={3} className="input text-sm resize-none" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost text-sm flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={creating || !createForm.name.trim()} className="btn-primary text-sm flex-1 justify-center disabled:opacity-50">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
