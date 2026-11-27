import React from 'react';
import { ClanEmblemFrame, parseClanIconId } from '../game/clansLogic';
import { RealisticFishThumb } from '../game/RealisticFishThumb';

const FRAME_STYLES: Record<
  ClanEmblemFrame,
  { outer: string; inner: string; accent: string; glow: string }
> = {
  gold: {
    outer: 'from-[#fde047] via-[#f59e0b] to-[#b45309] border-[#fef08a]',
    inner: 'from-[#451a03] via-[#78350f] to-[#2a1205]',
    accent: '#fde047',
    glow: 'shadow-[0_4px_14px_rgba(245,158,11,0.35)]',
  },
  platinum: {
    outer: 'from-[#f8fafc] via-[#cbd5e1] to-[#38bdf8] border-[#e0f2fe]',
    inner: 'from-[#0f172a] via-[#1e293b] to-[#082f49]',
    accent: '#bae6fd',
    glow: 'shadow-[0_4px_14px_rgba(56,189,248,0.35)]',
  },
  ice: {
    outer: 'from-[#e0f2fe] via-[#38bdf8] to-[#0369a1] border-[#bae6fd]',
    inner: 'from-[#082f49] via-[#0c4a6e] to-[#0f172a]',
    accent: '#7dd3fc',
    glow: 'shadow-[0_4px_14px_rgba(14,165,233,0.35)]',
  },
  abyss: {
    outer: 'from-[#e9d5ff] via-[#a855f7] to-[#4c1d95] border-[#d8b4fe]',
    inner: 'from-[#1e1b4b] via-[#312e81] to-[#0f172a]',
    accent: '#c084fc',
    glow: 'shadow-[0_4px_14px_rgba(168,85,247,0.35)]',
  },
  emerald: {
    outer: 'from-[#bbf7d0] via-[#10b981] to-[#065f46] border-[#6ee7b7]',
    inner: 'from-[#022c22] via-[#064e3b] to-[#062e24]',
    accent: '#6ee7b7',
    glow: 'shadow-[0_4px_14px_rgba(16,185,129,0.32)]',
  },
  crimson: {
    outer: 'from-[#fecaca] via-[#ef4444] to-[#7f1d1d] border-[#fca5a5]',
    inner: 'from-[#450a0a] via-[#7f1d1d] to-[#1c1917]',
    accent: '#fca5a5',
    glow: 'shadow-[0_4px_14px_rgba(239,68,68,0.35)]',
  },
};

export const ClanEmblemBadge: React.FC<{
  iconId?: string | null;
  size?: number;
  className?: string;
}> = ({ iconId, size = 56, className = '' }) => {
  const { frame, speciesId } = parseClanIconId(iconId);
  const style = FRAME_STYLES[frame];

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-2xl bg-gradient-to-br ${style.outer} border-2 p-[3px] flex items-center justify-center shrink-0 ${style.glow} ${className}`}
    >
      <div
        className={`w-full h-full rounded-[11px] bg-gradient-to-br ${style.inner} flex items-center justify-center overflow-hidden relative`}
      >
        <div
          className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-white/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full h-full flex items-center justify-center p-0.5">
          <RealisticFishThumb
            fishId={speciesId}
            alt={`Clan emblem fish ${speciesId}`}
            className="w-full h-full object-contain shrink-0 drop-shadow-[0_2px_4px_rgba(2,6,23,0.5)]"
            square
          />
        </div>
      </div>
      <span
        style={{ backgroundColor: style.accent }}
        className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[#0f172a] shadow-sm pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
