import { HelpCircle, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { formatTimer } from '../game/engine';

interface TopTimerBarProps {
  secondsLeft: number;
  totalSeconds: number;
  isPaused: boolean;
  isMuted: boolean;
  score: number;
  sector: number;
  strikes: number;
  maxStrikes: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onOpenRules: () => void;
  onReset: () => void;
}

export function TopTimerBar({
  secondsLeft,
  totalSeconds,
  isPaused,
  isMuted,
  score,
  sector,
  strikes,
  maxStrikes,
  onTogglePause,
  onToggleMute,
  onOpenRules,
  onReset,
}: TopTimerBarProps) {
  const ratio = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  const isUrgent = secondsLeft <= 5;
  // Pill perimeter progress arc along the capsule
  const pillPath =
    'M 80 6 H 130 A 26 26 0 0 1 130 58 H 30 A 26 26 0 0 1 30 6 Z';
  const pathLen = 364;
  const dashOffset = pathLen * (1 - ratio);

  return (
    <header className="relative w-full pt-2.5 pb-1 px-4 sm:px-7 select-none z-20 shrink-0">
      {/* Subtle full-width horizontal hairline matching the reference top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 right-4 sm:left-7 sm:right-7 top-[34px] h-px bg-gradient-to-r from-white/30 via-white/20 to-white/25"
      />
      {/* Left vertical frame corner tick from screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute left-7 top-0 h-[34px] w-px bg-white/30"
      />

      <div className="relative flex items-start justify-between gap-4">
        {/* Far-left quiet brand & numeric run stats */}
        <div className="flex items-center gap-3 pt-1 min-w-0">
          <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-white/90 uppercase whitespace-nowrap shrink-0">
            Dead Drop
          </span>
          <span className="hidden md:inline-flex items-center gap-2 font-mono text-[11px] text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
            <span>SEC {sector}</span>
            <span aria-hidden="true">·</span>
            <span>PTS {score}</span>
            <span aria-hidden="true">·</span>
            <span className={strikes > 0 ? 'text-rose-400' : 'text-zinc-400'}>
              ERR {strikes}/{maxStrikes}
            </span>
          </span>
        </div>

        {/* Center iconic capsule countdown timer */}
        <div className="relative flex flex-col items-center -mt-1 shrink-0">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
            className="group relative flex items-center justify-center w-[160px] h-[64px] cursor-pointer transition-transform duration-150 active:scale-95"
          >
            {/* Dark capsule backdrop breaking the hairline */}
            <div className="absolute inset-[5px] rounded-full bg-gradient-to-b from-[#17191f] to-[#0d0e13] border border-white/15 shadow-[0_8px_28px_rgba(0,0,0,0.8)]" />
            {/* Inner metallic bevel ring */}
            <svg
              viewBox="0 0 160 64"
              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              aria-hidden="true"
            >
              <path
                d={pillPath}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="3.5"
              />
              <path
                d={pillPath}
                fill="none"
                stroke={isUrgent ? '#ff294d' : '#c8cbd4'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset,stroke] duration-300"
                style={{
                  filter: isUrgent
                    ? 'drop-shadow(0 0 8px rgba(255,41,77,0.85))'
                    : 'drop-shadow(0 0 6px rgba(220,225,235,0.35))',
                }}
              />
            </svg>
            <span
              className={`relative font-display font-bold text-[38px] leading-none tracking-[0.04em] tabular-nums transition-colors ${
                isUrgent ? 'text-[#ff3b5c]' : 'text-zinc-100'
              }`}
              style={{
                textShadow: isUrgent
                  ? '0 0 18px rgba(255,41,77,0.55)'
                  : '0 2px 10px rgba(0,0,0,0.6)',
              }}
            >
              {formatTimer(secondsLeft)}
            </span>
          </button>

          <span className="mt-1 font-display text-[11px] font-semibold tracking-[0.14em] text-zinc-300/90 uppercase whitespace-nowrap">
            {isPaused ? 'Timer Paused' : 'Time Remaining'}
          </span>
        </div>

        {/* Far-right minimal functional utility buttons */}
        <div className="flex items-center gap-1 pt-0.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
            title={isPaused ? 'Resume (P)' : 'Pause (P)'}
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            title={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenRules}
            aria-label="Open game rules"
            title="How to play"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onReset}
            aria-label="Restart game"
            title="Restart match"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
