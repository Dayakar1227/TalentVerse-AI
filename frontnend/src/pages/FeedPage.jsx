import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Eye, CheckCircle, Zap, Sparkles, RefreshCw,
  Image, Video, MoreHorizontal, Share2, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getFeed, likeFeedItem, recordView, resolveAssetUrl } from '../lib/api.js';

const CATEGORIES = ['All', 'Photography', 'Video Edit', 'Direction', 'Story Writing', 'Design', 'Music', 'Theatre'];

function timeAgo(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d)) return '';
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function FeedCard({ item, onLike, liked }) {
  const isVideo = item.image_url?.includes('.mp4');
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/profile/${item.creator_id}`;
    try { await navigator.clipboard.writeText(url); } catch { window.prompt('Profile link:', url); }
    setMenuOpen(false);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-hover overflow-hidden group flex flex-col"
    >
      {/* Media */}
      <div className="relative bg-surface-700 overflow-hidden" style={{ aspectRatio: '4/3' }}>
        {isVideo ? (
          <video
            src={resolveAssetUrl(item.image_url)}
            className="w-full h-full object-cover"
            muted loop
            onMouseEnter={e => e.target.play()}
            onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0; }}
          />
        ) : imgError ? (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-10 h-10 text-slate-600" />
          </div>
        ) : (
          <img
            src={resolveAssetUrl(item.image_url)}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-slow"
            onError={() => setImgError(true)}
          />
        )}

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-fast" />

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className="badge bg-black/50 text-white border border-white/10 backdrop-blur-sm text-xs">
            {isVideo ? <Video className="w-3 h-3" /> : <Image className="w-3 h-3" />}
            {item.category}
          </span>
        </div>

        {/* Verified badge */}
        {item.verification_status === 'verified' && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-teal-500/80 text-white border border-teal-400/30 backdrop-blur-sm text-xs">
              <CheckCircle className="w-3 h-3" /> Verified
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Creator row */}
        <div className="flex items-center justify-between mb-3">
          <Link to={`/profile/${item.creator_id}`} className="flex items-center gap-2 group/creator min-w-0">
            <img
              src={item.creator_avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(item.creator_name || 'TV')}`}
              alt={item.creator_name}
              className="w-8 h-8 rounded-full object-cover border border-surface-500 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate group-hover/creator:text-brand-300 transition-fast">
                {item.creator_name}
              </p>
              <p className="text-xs text-slate-500 truncate">{item.creator_trust_level}</p>
            </div>
          </Link>

          {/* More menu */}
          <div className="relative flex-shrink-0">
            <button onClick={() => setMenuOpen(v => !v)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-surface-600 transition-fast">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 top-8 z-20 w-36 bg-surface-700 border border-surface-600 rounded-xl shadow-glow overflow-hidden">
                  <button onClick={handleShare}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-surface-600 transition-fast">
                    <Share2 className="w-3.5 h-3.5" /> Share profile
                  </button>
                  <Link to={`/profile/${item.creator_id}?chat=1`}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-surface-600 transition-fast">
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Title + desc */}
        <h3 className="font-semibold text-white text-sm mb-1 line-clamp-1">{item.title}</h3>
        {item.description && (
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-3">{item.description}</p>
        )}

        {/* Tags */}
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.tags.slice(0, 3).map(t => (
              <span key={t} className="text-xs text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full">#{t}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-surface-700">
          <div className="flex items-center gap-3">
            <button onClick={() => onLike(item.id)}
              className={`flex items-center gap-1.5 text-xs transition-fast ${liked ? 'text-rose-400' : 'text-slate-500 hover:text-rose-400'}`}>
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              <span>{(item.likes || 0) + (liked ? 1 : 0)}</span>
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Eye className="w-4 h-4" />
              <span>{item.views || 0}</span>
            </div>
          </div>
          <span className="text-xs text-slate-600">{timeAgo(item.created_at)}</span>
        </div>
      </div>
    </motion.article>
  );
}

export default function FeedPage({ user }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(new Set());
  const [refreshKey, setRefreshKey] = useState(0);
  const loaderRef = useRef(null);
  const LIMIT = 12;

  // Load feed
  const loadFeed = useCallback(async (pg, cat, reset) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getFeed({ page: pg, limit: LIMIT, category: cat });
      setItems(prev => reset ? data : [...prev, ...data]);
      setHasMore(data.length === LIMIT);
    } catch (e) {
      setError(e.message || 'Could not load feed.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial + category change
  useEffect(() => {
    setPage(1);
    setItems([]);
    setHasMore(true);
    loadFeed(1, category, true);
  }, [category, refreshKey, loadFeed]);

  // Infinite scroll observer
  useEffect(() => {
    if (!loaderRef.current) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !isLoading) {
        const next = page + 1;
        setPage(next);
        loadFeed(next, category, false);
      }
    }, { threshold: 0.1 });
    obs.observe(loaderRef.current);
    return () => obs.disconnect();
  }, [hasMore, isLoading, page, category, loadFeed]);

  const handleLike = async (id) => {
    if (liked.has(id)) return;
    setLiked(prev => new Set([...prev, id]));
    try { await likeFeedItem(id); } catch { /* silent */ }
  };

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Creative Feed</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Home Feed</h1>
          <p className="text-sm text-slate-400 mt-1">Discover verified work from India's creative community.</p>
        </div>
        <button onClick={() => setRefreshKey(k => k + 1)}
          className="btn-secondary text-sm py-2">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </motion.div>

      {/* Category filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-fast border ${
              category === cat
                ? 'bg-brand-500/15 border-brand-500/40 text-brand-300'
                : 'bg-surface-700 border-surface-600 text-slate-400 hover:text-white hover:border-surface-500'
            }`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {/* Feed grid */}
      {items.length === 0 && !isLoading ? (
        <div className="card flex flex-col items-center gap-4 py-16 text-center">
          <div className="p-4 rounded-2xl bg-surface-700 border border-surface-600">
            <Sparkles className="w-8 h-8 text-slate-500" />
          </div>
          <div>
            <p className="font-semibold text-white">No posts yet</p>
            <p className="text-sm text-slate-400 mt-1">
              Be the first! <Link to="/upload" className="text-brand-400 hover:text-brand-300">Upload your work</Link> to appear in the feed.
            </p>
          </div>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {items.map((item, i) => (
            <div key={`${item.id}-${i}`} className="break-inside-avoid mb-4">
              <FeedCard item={item} onLike={handleLike} liked={liked.has(item.id)} />
            </div>
          ))}
          {/* Skeleton loaders */}
          {isLoading && Array(LIMIT).fill(0).map((_, i) => (
            <div key={`sk-${i}`} className="break-inside-avoid mb-4">
              <div className="card overflow-hidden animate-pulse">
                <div className="bg-surface-600 w-full" style={{ aspectRatio: '4/3' }} />
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-600" />
                    <div className="h-3 bg-surface-600 rounded flex-1" />
                  </div>
                  <div className="h-3 bg-surface-600 rounded w-3/4" />
                  <div className="h-2 bg-surface-700 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Infinite scroll trigger */}
      <div ref={loaderRef} className="h-4" />

      {/* End of feed */}
      {!hasMore && items.length > 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Zap className="w-5 h-5 text-gold-400" />
          <p className="text-sm text-slate-500">You're all caught up!</p>
          <button onClick={() => setRefreshKey(k => k + 1)}
            className="text-xs text-brand-400 hover:text-brand-300 transition-fast">
            Refresh feed
          </button>
        </div>
      )}
    </div>
  );
}
