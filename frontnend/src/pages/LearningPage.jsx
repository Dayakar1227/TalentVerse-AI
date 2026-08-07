import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Star, PlayCircle, ExternalLink, Sparkles, ArrowUpRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

// Curated learning resources for all 24 film crafts
const courseCatalog = [
  // Acting
  { title: 'Stanislavski Method Acting', crafts: ['Acting', 'CREATIVE'], level: 'Beginner', duration: '3h 20m', rating: 4.9, link: 'https://www.youtube.com/results?search_query=stanislavski+method+acting+tutorial', platform: 'YouTube', color: 'from-rose-500/20 to-rose-500/5', accent: 'text-rose-400', tag: 'Most Popular' },
  { title: 'Screen Acting for Film & OTT', crafts: ['Acting'], level: 'Intermediate', duration: '5h 10m', rating: 4.8, link: 'https://www.masterclass.com/categories/film-tv', platform: 'MasterClass', color: 'from-pink-500/20 to-pink-500/5', accent: 'text-pink-400', tag: null },

  // Direction
  { title: 'Film Direction Fundamentals', crafts: ['Direction', 'CREATIVE'], level: 'Beginner', duration: '4h 30m', rating: 4.8, link: 'https://www.youtube.com/results?search_query=film+direction+fundamentals+hindi', platform: 'YouTube', color: 'from-brand-500/20 to-brand-500/5', accent: 'text-brand-400', tag: 'Top Rated' },
  { title: 'Shot Planning & Storyboarding', crafts: ['Direction', 'Cinematography'], level: 'Intermediate', duration: '3h 45m', rating: 4.7, link: 'https://www.skillshare.com/search?query=storyboarding+film', platform: 'Skillshare', color: 'from-violet-500/20 to-violet-500/5', accent: 'text-violet-400', tag: null },

  // Cinematography
  { title: 'Cinematography Masterclass', crafts: ['Cinematography', 'Photography'], level: 'Intermediate', duration: '6h 15m', rating: 4.9, link: 'https://www.masterclass.com/classes/roger-deakins-teaches-cinematography', platform: 'MasterClass', color: 'from-blue-500/20 to-blue-500/5', accent: 'text-blue-400', tag: 'Industry Expert' },
  { title: 'ARRI Alexa Camera Operation', crafts: ['Cinematography'], level: 'Advanced', duration: '4h 50m', rating: 4.7, link: 'https://www.youtube.com/results?search_query=ARRI+Alexa+camera+tutorial', platform: 'YouTube', color: 'from-sky-500/20 to-sky-500/5', accent: 'text-sky-400', tag: 'Free' },

  // Editing
  { title: 'DaVinci Resolve Full Workflow', crafts: ['Editing', 'Color Grading', 'CREATIVE'], level: 'Beginner', duration: '6h 30m', rating: 4.9, link: 'https://www.youtube.com/results?search_query=davinci+resolve+full+tutorial+2024', platform: 'YouTube', color: 'from-orange-500/20 to-orange-500/5', accent: 'text-orange-400', tag: 'Free' },
  { title: 'Avid Media Composer for Films', crafts: ['Editing'], level: 'Advanced', duration: '5h 20m', rating: 4.6, link: 'https://www.udemy.com/courses/search/?q=avid+media+composer', platform: 'Udemy', color: 'from-amber-500/20 to-amber-500/5', accent: 'text-amber-400', tag: null },

  // VFX
  { title: 'VFX Compositing with Nuke', crafts: ['Visual Effects (VFX)', 'Animation'], level: 'Advanced', duration: '8h 00m', rating: 4.8, link: 'https://www.foundry.com/learning/nuke-tutorials', platform: 'Foundry', color: 'from-indigo-500/20 to-indigo-500/5', accent: 'text-indigo-400', tag: 'Industry Standard' },
  { title: 'After Effects for Film VFX', crafts: ['Visual Effects (VFX)', 'Animation', 'CREATIVE'], level: 'Intermediate', duration: '5h 40m', rating: 4.7, link: 'https://www.youtube.com/results?search_query=after+effects+vfx+tutorial+2024', platform: 'YouTube', color: 'from-purple-500/20 to-purple-500/5', accent: 'text-purple-400', tag: 'Free' },

  // Sound
  { title: 'Film Sound Design from Scratch', crafts: ['Sound Design', 'Dubbing & Voice'], level: 'Beginner', duration: '4h 10m', rating: 4.7, link: 'https://www.youtube.com/results?search_query=film+sound+design+tutorial', platform: 'YouTube', color: 'from-cyan-500/20 to-cyan-500/5', accent: 'text-cyan-400', tag: null },
  { title: 'Dolby Atmos Mixing for Cinema', crafts: ['Sound Design'], level: 'Advanced', duration: '3h 55m', rating: 4.9, link: 'https://learning.dolby.com', platform: 'Dolby Learning', color: 'from-teal-500/20 to-teal-500/5', accent: 'text-teal-400', tag: 'Pro' },

  // Screenplay
  { title: 'Screenplay Structure & Format', crafts: ['Screenplay', 'CREATIVE'], level: 'Beginner', duration: '3h 20m', rating: 4.8, link: 'https://www.coursera.org/search?query=screenwriting', platform: 'Coursera', color: 'from-gold-500/20 to-gold-500/5', accent: 'text-gold-400', tag: null },
  { title: 'Writing for Indian OTT Platforms', crafts: ['Screenplay', 'Documentary'], level: 'Intermediate', duration: '4h 00m', rating: 4.6, link: 'https://www.youtube.com/results?search_query=writing+OTT+web+series+India', platform: 'YouTube', color: 'from-yellow-500/20 to-yellow-500/5', accent: 'text-yellow-400', tag: 'Trending' },

  // Modelling
  { title: 'Film & Commercial Modelling Basics', crafts: ['Modelling', 'Acting'], level: 'Beginner', duration: '2h 30m', rating: 4.5, link: 'https://www.youtube.com/results?search_query=film+commercial+modelling+india+tutorial', platform: 'YouTube', color: 'from-fuchsia-500/20 to-fuchsia-500/5', accent: 'text-fuchsia-400', tag: null },

  // Production Design
  { title: 'Production Design for Film Sets', crafts: ['Production Design', 'CREATIVE'], level: 'Intermediate', duration: '4h 45m', rating: 4.7, link: 'https://www.skillshare.com/search?query=film+production+design', platform: 'Skillshare', color: 'from-green-500/20 to-green-500/5', accent: 'text-green-400', tag: null },

  // RECRUITER
  { title: 'Casting & Talent Scouting for Film', crafts: ['Casting', 'RECRUITER'], level: 'Beginner', duration: '2h 50m', rating: 4.6, link: 'https://www.linkedin.com/learning/search?keywords=casting+film+talent', platform: 'LinkedIn Learning', color: 'from-slate-500/20 to-slate-500/5', accent: 'text-slate-300', tag: null },
];

const levelColors = {
  Beginner: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
  Intermediate: 'text-gold-400 bg-gold-500/10 border-gold-500/20',
  Advanced: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

function normalize(v) { return String(v || '').toLowerCase(); }

export default function LearningPage({ user }) {
  const [level, setLevel] = useState('All');
  const [selectedCraft, setSelectedCraft] = useState('All');

  const userCrafts = useMemo(() =>
    [user.role, ...(user.roles || []), ...(user.interestedRoles || []), ...(user.skills || [])].filter(Boolean),
    [user]
  );

  const allCrafts = useMemo(() => {
    const crafts = new Set(['All']);
    courseCatalog.forEach(c => c.crafts.forEach(r => { if (r !== 'CREATIVE' && r !== 'RECRUITER') crafts.add(r); }));
    return [...crafts];
  }, []);

  const courses = useMemo(() => {
    return courseCatalog
      .map(c => {
        const score = c.crafts.reduce((t, r) =>
          userCrafts.some(ur => normalize(ur).includes(normalize(r)) || normalize(r).includes(normalize(ur))) ? t + 1 : t, 0);
        return { ...c, score };
      })
      .filter(c => c.score > 0 || c.crafts.includes('CREATIVE'))
      .filter(c => level === 'All' || c.level === level)
      .filter(c => selectedCraft === 'All' || c.crafts.includes(selectedCraft))
      .sort((a, b) => b.score - a.score);
  }, [level, selectedCraft, userCrafts]);

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Film Craft Learning</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Learning Hub</h1>
          <p className="text-sm text-slate-400 mt-1">
            {userCrafts.length
              ? `Curated resources for: ${userCrafts.slice(0, 3).join(', ')}`
              : 'Add your crafts to your profile for personalised recommendations.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-700 border border-surface-600">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(l => (
            <button key={l} onClick={() => setLevel(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-fast ${
                level === l ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30' : 'text-slate-400 hover:text-white'
              }`}>{l}</button>
          ))}
        </div>
      </motion.div>

      {/* Craft filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {allCrafts.slice(0, 12).map(craft => (
          <button key={craft} onClick={() => setSelectedCraft(craft)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-fast border flex-shrink-0 ${
              selectedCraft === craft
                ? 'bg-gold-500/15 border-gold-500/40 text-gold-300'
                : 'bg-surface-700 border-surface-600 text-slate-400 hover:text-white'
            }`}>
            {craft}
          </button>
        ))}
      </div>

      {/* Banner */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="relative overflow-hidden rounded-2xl p-5"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.2), rgba(251,191,36,0.08))', border: '1px solid rgba(124,58,255,0.2)' }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-3 rounded-xl bg-brand-500/20 border border-brand-500/30">
            <BookOpen className="w-6 h-6 text-brand-300" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">{courses.length} resources matched to your craft</h3>
            <p className="text-xs text-slate-400 mt-0.5">Curated links to YouTube, MasterClass, Coursera & more — all for India's film industry.</p>
          </div>
          <span className="badge bg-gold-500/10 border border-gold-500/20 text-gold-400 px-3 py-1.5 flex-shrink-0">
            <Star className="w-3 h-3 fill-current" /> AI Matched
          </span>
        </div>
      </motion.div>

      {/* Course grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {courses.length ? courses.map((course, i) => (
          <motion.a key={course.title} href={course.link} target="_blank" rel="noopener noreferrer"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            whileHover={{ y: -2 }}
            className={`relative card-hover p-5 flex flex-col bg-gradient-to-b ${course.color} group cursor-pointer`}>
            {course.tag && (
              <div className={`absolute top-4 right-4 badge border text-xs ${levelColors[course.level] || ''}`}>{course.tag}</div>
            )}
            <div className="p-2.5 rounded-xl bg-surface-700 border border-surface-600 w-fit mb-4 group-hover:border-brand-500/30 transition-fast">
              <PlayCircle className={`w-5 h-5 ${course.accent}`} />
            </div>
            <h3 className="font-semibold text-white text-sm leading-tight mb-2 flex-1">{course.title}</h3>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {course.crafts.filter(r => r !== 'CREATIVE' && r !== 'RECRUITER').slice(0, 2).map(r => (
                <span key={r} className="badge bg-surface-600 border border-surface-500 text-slate-400 text-xs">{r}</span>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.duration}</span>
                <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-gold-400 text-gold-400" />{course.rating}</span>
              </div>
              <span className={`badge border text-xs ${levelColors[course.level]}`}>{course.level}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-surface-600 flex items-center justify-between">
              <span className="text-xs text-slate-500">via {course.platform}</span>
              <span className={`text-xs font-semibold ${course.accent} flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-fast`}>
                Open <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </motion.a>
        )) : (
          <div className="md:col-span-2 xl:col-span-3 card p-10 text-center">
            <p className="text-slate-400 text-sm">No courses match this filter. Try selecting a different craft or level.</p>
          </div>
        )}
      </div>

      {/* Platforms */}
      <div className="card p-5">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-3">Platforms We Link To</p>
        <div className="flex flex-wrap gap-2">
          {['YouTube', 'MasterClass', 'Skillshare', 'Coursera', 'Udemy', 'LinkedIn Learning', 'Foundry', 'Dolby Learning'].map(p => (
            <span key={p} className="badge bg-surface-600 border border-surface-500 text-slate-300 text-xs py-1.5 px-3">
              <CheckCircle className="w-3 h-3 text-teal-400" /> {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
