import { Award, Play, RotateCcw, Shield, Target, X } from 'lucide-react';
import { COLOR_THEMES, TARGET_PROGRESS_GOAL } from '../game/constants';
import { CardColor, GameState, GameStats } from '../game/types';

interface GameOverlayProps {
  mode: GameState | 'RULES';
  targetColor: CardColor;
  score: number;
  sector: number;
  stats: GameStats;
  onResume: () => void;
  onNextSector: () => void;
  onRestart: () => void;
  onCloseRules: () => void;
}

export function GameOverlay({
  mode,
  targetColor,
  score,
  sector,
  stats,
  onResume,
  onNextSector,
  onRestart,
  onCloseRules,
}: GameOverlayProps) {
  if (mode === 'PLAYING') return null;

  const theme = COLOR_THEMES[targetColor];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div
        className="relative w-full max-w-[460px] rounded-2xl border p-6 sm:p-7 hud-panel shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
        style={{
          borderColor:
            mode === 'ROUND_SUMMARY'
              ? `${theme.border}88`
              : mode === 'GAME_OVER'
                ? 'rgba(255,41,77,0.65)'
                : 'rgba(255,255,255,0.18)',
        }}
      >
        {mode === 'RULES' && (
          <button
            type="button"
            onClick={onCloseRules}
            aria-label="Close rules"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {mode === 'PAUSED' && (
          <>
            <h2 className="font-display text-3xl font-bold tracking-[0.06em] text-white uppercase">
              Match Paused
            </h2>
            <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
              The swap timer is held. Resume when you are ready to continue Sector {sector}.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onResume}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-500 px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-white uppercase transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" /> Resume
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 hover:bg-white/10 px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-zinc-100 uppercase transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Restart
              </button>
            </div>
          </>
        )}

        {mode === 'RULES' && (
          <>
            <h2 className="font-display text-3xl font-bold tracking-[0.06em] text-white uppercase">
              How to Play
            </h2>
            <div className="mt-4 space-y-3 text-sm text-zinc-300 leading-relaxed hud-scroll max-h-[60vh] overflow-y-auto pr-1">
              <div className="flex items-start gap-3">
                <Target className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <p>
                  <strong className="text-white">Match & Confirm ({TARGET_PROGRESS_GOAL} total):</strong>{' '}
                  Select any card matching the Target Color panel and click the match ribbon
                  (or press Enter) to lock it toward your Crewmate Task.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <RotateCcw className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                <p>
                  <strong className="text-white">Pass & Receive:</strong>{' '}
                  Click <span className="text-amber-300">@PHANTOM_07</span> (bottom-left) to pass
                  your selected non-matching card out and pull a fresh card from{' '}
                  <span className="text-amber-300">@VORTEX_404</span> (bottom-right).
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-4 h-4 text-violet-400 shrink-0 mt-1" />
                <p>
                  <strong className="text-white">Scan & Deflect:</strong>{' '}
                  <strong>Scan</strong> (Q) reveals the incoming card color and exposes Decoy Trap
                  cards before you confirm them. <strong>Deflect</strong> (E) shields your matching
                  card when the 20s Dumpster Dive timer triggers a forced ring swap.
                </p>
              </div>
              <p className="text-xs text-zinc-400 pt-2 border-t border-white/10 font-mono">
                Keys: 1–5 Select Card · Enter Confirm/Pass · ← Pass Out · Q Scan · E Deflect · P Pause
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseRules}
              className="mt-6 w-full rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-white uppercase transition-colors cursor-pointer"
            >
              Back to Table
            </button>
          </>
        )}

        {mode === 'ROUND_SUMMARY' && (
          <>
            <div className="flex items-center gap-2 text-amber-300 mb-2">
              <Award className="w-5 h-5" />
              <span className="font-mono text-xs tracking-[0.1em] uppercase">
                Sector {sector} Complete
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-[0.06em] text-white uppercase">
              Crewmate Task Verified
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              All {TARGET_PROGRESS_GOAL} {theme.label} target cards locked ahead of the ring.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4 font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Score</div>
                <div className="text-xl font-bold text-white">{score}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Best</div>
                <div className="text-xl font-bold text-amber-300">{stats.bestScore}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Streak</div>
                <div className="text-xl font-bold text-emerald-300">{stats.winStreak}</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onNextSector}
                className="flex-1 rounded-lg px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-white uppercase transition-colors cursor-pointer"
                style={{
                  background: `linear-gradient(90deg, ${theme.swatchStart}, ${theme.swatchEnd})`,
                  boxShadow: `0 0 20px ${theme.glow}`,
                }}
              >
                Next Sector
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="rounded-lg border border-white/20 hover:bg-white/10 px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-zinc-100 uppercase transition-colors cursor-pointer"
              >
                Replay
              </button>
            </div>
          </>
        )}

        {mode === 'GAME_OVER' && (
          <>
            <h2 className="font-display text-3xl font-bold tracking-[0.06em] text-rose-400 uppercase">
              Signal Compromised
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              Three errors tripped the Dumpster Dive relay. Try again with Scan and Deflect ready.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4 font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Score</div>
                <div className="text-xl font-bold text-white">{score}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Best</div>
                <div className="text-xl font-bold text-amber-300">{stats.bestScore}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-400 uppercase">Cleared</div>
                <div className="text-xl font-bold text-zinc-200">{stats.tasksCompleted}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onRestart}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-500 px-4 py-2.5 font-display text-base font-bold tracking-[0.08em] text-white uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Play Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
