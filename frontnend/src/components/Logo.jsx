import React from 'react';

export default function Logo({ className = '', iconOnly = false, size = 'md' }) {
  const sizes = { sm: { icon: 24, text: 'text-sm' }, md: { icon: 30, text: 'text-base' }, lg: { icon: 40, text: 'text-xl' } };
  const s = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric TV mark */}
      <svg width={s.icon} height={s.icon} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="tv-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9166ff" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        {/* Diamond / rhombus shape */}
        <path d="M16 2 L30 16 L16 30 L2 16 Z" fill="url(#tv-grad)" opacity="0.15" />
        <path d="M16 2 L30 16 L16 30 L2 16 Z" stroke="url(#tv-grad)" strokeWidth="1.5" fill="none" />
        {/* Inner T mark */}
        <path d="M10 11.5 L22 11.5 M16 11.5 L16 21" stroke="url(#tv-grad)" strokeWidth="2" strokeLinecap="round" />
        {/* Corner dot */}
        <circle cx="27" cy="9" r="2" fill="#fbbf24" opacity="0.8" />
      </svg>

      {!iconOnly && (
        <span className={`font-display font-bold tracking-tight ${s.text}`}>
          <span className="text-white">Talent</span>
          <span className="text-gradient-brand">Verse</span>
        </span>
      )}
    </div>
  );
}
