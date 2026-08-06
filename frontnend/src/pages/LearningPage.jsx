import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Star, PlayCircle, ExternalLink, Sparkles, ArrowUpRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const courseCatalog = [
  {
    title: 'Portfolio Storytelling for Recruiters',
    roles: ['CREATIVE', 'Photographer', 'Designer'],
    level: 'Beginner',
    duration: '2h 10m',
    rating: 4.8,
    link: 'https://www.youtube.com/results?search_query=portfolio+storytelling+for+creatives',
    platform: 'YouTube',
    color: 'from-violet-500/20 to-violet-500/5',
    accent: 'text-violet-400',
    tag: 'Most Popular',
  },
  {
    title: 'Cinematic Video Editing Workflow',
    roles: ['Video Edit', 'Editor', 'Colorist'],
    level: 'Intermediate',
    duration: '4h 20m',
    rating: 4.9,
    link: 'https://www.youtube.com/results?search_query=cinematic+video+editing+premiere+pro',
    platform: 'YouTube',
    color: 'from-blue-500/20 to-blue-500/5',
    accent: 'text-blue-400',
    tag: 'Top Rated',
  },
  {
    title: 'Direction & Shot Planning Masterclass',
    roles: ['Direction', 'Director', 'Assistant Director'],
    level: 'Intermediate',
    duration: '3h 45m',
    rating: 4.7,
    link: 'https://www.masterclass.com/categories/film-tv',
    platform: 'MasterClass',
    color: 'from-teal-500/20 to-teal-500/5',
    accent: 'text-teal-400',
    tag: null,
  },
  {
    title: 'Commercial Photography Lighting',
    roles: ['Photography', 'Photographer'],
    level: 'Advanced',
    duration: '5h 05m',
    rating: 4.9,
    link: 'https://www.skillshare.com/search?query=commercial+photography+lighting',
    platform: 'Skillshare',
    color: 'from-gold-500/20 to-gold-500/5',
    accent: 'text-gold-400',
    tag: 'Trending',
  },
  {
    title: 'Scriptwriting for Short Films',
    roles: ['Story Writing', 'Writer', 'Scriptwriter'],
    level: 'Beginner',
    duration: '2h 55m',
    rating: 4.6,
    link: 'https://www.coursera.org/search?query=screenwriting',
    platform: 'Coursera',
    color: 'from-rose-500/20 to-rose-500/5',
    accent: 'text-rose-400',
    tag: null,
  },
  {
    title: 'Client Communication for Freelancers',
    roles: ['CREATIVE', 'RECRUITER', 'Freelancer'],
    level: 'Beginner',
    duration: '1h 40m',
    rating: 4.8,
    link: 'https://www.udemy.com/courses/search/?q=freelancer+client+communication',
    platform: 'Udemy',
    color: 'from-indigo-500/20 to-indigo-500/5',
    accent: 'text-indigo-400',
    tag: null,
  },
  {
    title: 'Color Grading with DaVinci Resolve',
    roles: ['Video Edit', 'Colorist', 'Director'],
    level: 'Advanced',
    duration: '6h 30m',
    rating: 4.9,
    link: 'https://www.youtube.com/results?search_query=davinci+resolve+color+grading+tutorial',
    platform: 'YouTube',
    color: 'from-orange-500/20 to-orange-500/5',
    accent: 'text-orange-400',
    tag: 'Free',
  },
  {
    title: 'Recruiter Talent Screening Basics',
    roles: ['RECRUITER'],
    level: 'Beginner',
    duration: '2h 25m',
    rating: 4.5,
    link: 'https://www.linkedin.com/learning/search?keywords=talent+screening',
    platform: 'LinkedIn Learning',
    color: 'from-cyan-500/20 to-cyan-500/5',
    accent: 'text-cyan-400',
    tag: null,
  },
  {
    title: 'Adobe Premiere Pro for Beginners',
    roles: ['Video Edit', 'Editor', 'CREATIVE'],
    level: 'Beginner',
    duration: '3h 15m',
    rating: 4.7,
    link: 'https://www.youtube.com/results?search_query=adobe+premiere+pro+beginners+2024',
    platform: 'YouTube',
    color: 'from-purple-500/20 to-purple-500/5',
    accent: 'text-purple-400',
    tag: 'Free',
  },
];

const levelColors = {
  Beginner: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
  Intermediate: 'text-gold-400 bg-gold-500/10 border-gold-500/20',
  Advanced: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

function normalize(v) { return String(v || '').toLowerCase(); }

export default function LearningPage({ user }) {
  const [level, setLevel] = useState('All');

  const userRoles = useMemo(() =>
    [user.role, ...(user.roles || []), ...(user.interestedRoles || []), ...(user.skills || [])].filter(Boolean),
    [user]
  );

  const courses = useMemo(() => {
    return courseCatalog
      .map(c => {
        const score = c.roles.reduce((t, r) =>
          userRoles.some(ur => normalize(ur).includes(normalize(r)) || normalize(r).includes(normalize(ur))) ? t + 1 : t, 0);
        return { ...c, score };
      })
      .filter(c => c.score > 0 || c.roles.includes('CREATIVE'))
      .filter(c => level === 'All' || c.level === level)
      .sort((a, b) => b.score - a.score);
  }, [level, userRoles]);

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Role-based Learning</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Learning Hub</h1>
          <p className="text-sm text-slate-400 mt-1">
            {userRoles.length
              ? `Curated for: ${userRoles.slice(0, 3).join(', ')}`
              : 'Complete your profile to get personalised recommendations.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-700 border border-surface-600">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(l => (
            <button key={l} onClick={() => setLevel(l)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-fast ${
                level === l ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30' : 'text-slate-400 hover:text-white'
              }`}>
              {l}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Featured banner */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,255,0.25), rgba(251,191,36,0.1))', border: '1px solid rgba(124,58,255,0.25)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-0 top-0 w-64 h-32 bg-gold-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-3 rounded-2xl bg-brand-500/20 border border-brand-500/30">
            <BookOpen className="w-7 h-7 text-brand-300" />
          </div>
          <div className="flex-1">
            <h3 className="font-display font-bold text-white text-lg">
              {courses.length} courses matched to your profile
            </h3>
            <p className="text-sm text-slate-300 mt-0.5">
              Click any course to open it on its learning platform. All curated for India's creative industry.
            </p>
          </div>
          <div className="flex items-center gap-1.5 badge bg-gold-500/10 border border-gold-500/20 text-gold-400 px-3 py-1.5">
            <Star className="w-3.5 h-3.5 fill-current" />
            AI Curated
          </div>
        </div>
      </motion.div>

      {/* Course grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {courses.map((course, i) => (
          <motion.a
            key={course.title}
            href={course.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -2 }}
            className={`relative card-hover p-5 flex flex-col bg-gradient-to-b ${course.color} group cursor-pointer`}
          >
            {/* Tag */}
            {course.tag && (
              <div className={`absolute top-4 right-4 badge border text-xs ${levelColors[course.level] || ''}`}>
                {course.tag}
              </div>
            )}

            {/* Icon */}
            <div className={`p-3 rounded-xl bg-surface-700 border border-surface-600 w-fit mb-4 group-hover:border-brand-500/30 transition-fast`}>
              <PlayCircle className={`w-6 h-6 ${course.accent}`} />
            </div>

            {/* Title */}
            <h3 className="font-semibold text-white text-sm leading-tight mb-2 flex-1">{course.title}</h3>

            {/* Role tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {course.roles.slice(0, 2).map(r => (
                <span key={r} className="badge bg-surface-600 border border-surface-500 text-slate-400 text-xs">{r}</span>
              ))}
            </div>

            {/* Meta row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.duration}</span>
                <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-gold-400 text-gold-400" />{course.rating}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`badge border text-xs ${levelColors[course.level]}`}>{course.level}</span>
                <div className={`p-1 rounded-lg bg-surface-600 ${course.accent}`}>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </div>
            </div>

            {/* Platform */}
            <div className="mt-3 pt-3 border-t border-surface-600 flex items-center justify-between">
              <span className="text-xs text-slate-500">via {course.platform}</span>
              <span className={`text-xs font-semibold ${course.accent} flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-fast`}>
                Open course <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </motion.a>
        ))}
      </div>

      {/* Platforms footer */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        className="card p-5">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest mb-4">Learning Platforms</p>
        <div className="flex flex-wrap gap-3">
          {['YouTube', 'Skillshare', 'Coursera', 'Udemy', 'MasterClass', 'LinkedIn Learning'].map(p => (
            <span key={p} className="badge bg-surface-600 border border-surface-500 text-slate-300 text-xs py-1.5 px-3">
              <CheckCircle className="w-3 h-3 text-teal-400" /> {p}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
