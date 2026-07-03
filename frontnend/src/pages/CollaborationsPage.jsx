import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MapPin, Search, Plus, MessageSquare, Navigation, Sparkles, Clapperboard, Video, UserPlus, Heart, Loader2 } from 'lucide-react';
import { expressCollaborationInterest, getCollaborations, resolveAssetUrl } from '../lib/api.js';

const budgetColors = {
  'Passion Project': 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  Split: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
  'Low Budget': 'bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-300',
  Paid: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
};

function formatDate(value) {
  if (!value) return 'recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'recently';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function CollaborationsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isLocating, setIsLocating] = useState(false);
  const [collaborations, setCollaborations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');

    getCollaborations({ category: filter, search })
      .then((data) => {
        if (active) setCollaborations(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load collaborations.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, search]);

  const filtered = useMemo(() => collaborations, [collaborations]);

  const handleLocate = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Use reverse geocoding to get city name from coordinates
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            
            // Extract city name from the response
            const city = data.address?.city || data.address?.town || data.address?.county || 'Unknown';
            
            // Filter collaborations by the detected city
            setSearch(city);
            setFilter('All');
          } catch (err) {
            console.error('Reverse geocoding error:', err);
          } finally {
            setIsLocating(false);
          }
        },
        () => setIsLocating(false),
      );
    } else {
      setIsLocating(false);
    }
  };

  const handleConnect = async (collab) => {
    try {
      await expressCollaborationInterest(collab.id);
    } catch {
      // Navigation still matters most here; interest can be retried from the profile/chat flow later.
    }

    if (collab.creator_id) {
      navigate(`/profile/${collab.creator_id}?chat=1`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex items-center space-x-2 text-sm font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
            <Sparkles className="h-4 w-4" /><span>AI Matchmaker</span>
          </div>
          <h1 className="mb-2 font-display text-3xl font-bold text-slate-900 dark:text-white">Creative Cooperation</h1>
          <p className="text-slate-500 dark:text-slate-400">Find collaborators across India's growing creative metros.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleLocate}
            className={`flex items-center space-x-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold soft-shadow transition-all hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900 ${isLocating ? 'animate-pulse text-violet-600' : 'text-slate-600 dark:text-slate-200'}`}
          >
            <Navigation className={`h-4 w-4 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Locating...' : 'Detect City'}</span>
          </button>
          <button className="rounded-2xl bg-violet-600 p-4 text-white soft-shadow transition-all hover:scale-105 hover:bg-violet-700">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 rounded-[32px] border border-slate-50 bg-white p-6 soft-shadow dark:border-slate-800 dark:bg-slate-900 md:flex-row">
        <div className="relative w-full flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by city, role, or project..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-2xl border-none bg-slate-50 py-3 pl-11 pr-4 outline-none transition-all focus:ring-2 focus:ring-violet-500/20 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div className="flex w-full items-center space-x-4 overflow-x-auto pb-2 md:w-auto md:pb-0">
          {['All', 'Film', 'Photography', 'Video', 'Theatre'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap rounded-xl px-5 py-2 text-sm font-bold transition-all ${filter === cat ? 'bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">{error}</div>}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center gap-3 rounded-[32px] bg-white p-10 text-slate-500 soft-shadow dark:bg-slate-900 dark:text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading collaborations...
          </div>
        ) : filtered.length ? filtered.map((collab) => (
          <div key={collab.id} className="flex flex-col overflow-hidden rounded-[32px] border border-slate-50 bg-white soft-shadow transition-all hover:border-violet-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-800">
            <div className="flex-1 p-8">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <img src={resolveAssetUrl(collab.creator_avatar) || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(collab.creator_name || 'TV')}`} className="h-12 w-12 rounded-2xl object-cover" alt={collab.creator_name} />
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{collab.title}</h3>
                    <p className="text-xs text-slate-400">by {collab.creator_name} • {formatDate(collab.created_at)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${budgetColors[collab.budget_type] ?? 'bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-300'}`}>
                    {collab.budget_type}
                  </span>
                  <div className="mt-2 flex items-center space-x-1 text-slate-400">
                    <MapPin className="h-3 w-3" /><span className="text-[10px] font-medium">{collab.location}</span>
                  </div>
                </div>
              </div>

              <p className="mb-6 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{collab.description}</p>

              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Roles Needed</p>
                <div className="flex flex-wrap gap-2">
                  {(collab.roles_needed || []).map((role) => (
                    <div key={role} className="flex items-center space-x-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <UserPlus className="h-3 w-3 text-violet-500" /><span>{role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-50 bg-slate-50/50 px-8 py-6 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-xs font-medium text-slate-400">{collab.interested_count || 0} interested</span>
              <div className="flex items-center space-x-2">
                <button className="p-3 text-slate-400 transition-colors hover:text-rose-500"><Heart className="h-5 w-5" /></button>
                <button onClick={() => handleConnect(collab)} className="flex items-center space-x-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-bold text-white soft-shadow transition-all hover:bg-violet-700">
                  <MessageSquare className="h-4 w-4" /><span>Connect</span>
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full rounded-[32px] border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No collaborations found for this filter.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-[32px] bg-gradient-to-br from-indigo-500 to-indigo-600 p-8 text-white soft-shadow">
          <Clapperboard className="mb-4 h-10 w-10 opacity-50" />
          <h3 className="mb-2 font-display text-xl font-bold">Bollywood Sprints</h3>
          <p className="text-sm text-indigo-100">Find lighting and sound teams for fast commercial shoots in Mumbai.</p>
        </div>
        <div className="rounded-[32px] bg-gradient-to-br from-violet-500 to-violet-600 p-8 text-white soft-shadow">
          <Video className="mb-4 h-10 w-10 opacity-50" />
          <h3 className="mb-2 font-display text-xl font-bold">OTT Content Crews</h3>
          <p className="text-sm text-violet-100">Build crews for web-series production in Delhi and Bengaluru.</p>
        </div>
        <div className="rounded-[32px] bg-gradient-to-br from-teal-500 to-teal-600 p-8 text-white soft-shadow">
          <Users className="mb-4 h-10 w-10 opacity-50" />
          <h3 className="mb-2 font-display text-xl font-bold">Vernacular Creators</h3>
          <p className="text-sm text-teal-100">Connect with regional language storytellers and artists.</p>
        </div>
      </div>
    </div>
  );
}
