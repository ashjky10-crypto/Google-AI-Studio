import { COLOR_THEMES, TARGET_PROGRESS_GOAL } from '../game/constants';
import { CardColor } from '../game/types';

interface TargetColorPanelProps {
  targetColor: CardColor;
  progress: number;
  selectedIsMatch: boolean;
  onConfirmSelected: () => void;
}

export function TargetColorPanel({
  targetColor,
  progress,
  selectedIsMatch,
  onConfirmSelected,
}: TargetColorPanelProps) {
  const theme = COLOR_THEMES[targetColor];
  const segments = Array.from({ length: TARGET_PROGRESS_GOAL }, (_, i) => i < progress);

  return (
    <section
      aria-label="Target Color Task"
      className="hud-panel relative rounded-2xl border p-4 sm:p-5 flex flex-col justify-between w-full max-w-[330px] lg:max-w-none"
      style={{
        borderColor: `${theme.border}66`,
        boxShadow: `0 18px 40px rgba(0,0,0,0.65), 0 0 28px ${theme.glowSoft}, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="font-display text-[20px] font-bold tracking-[0.06em] text-zinc-100 uppercase leading-none">
          Target Color
        </h2>
        <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-zinc-200 uppercase">
          {theme.glyph} {theme.label}
        </span>
      </div>

      {/* Prominent Beveled Glowing Target Swatch */}
      <div
        className="relative rounded-xl p-[3px] mb-4"
        style={{
          background: `linear-gradient(135deg, ${theme.border}, rgba(255,255,255,0.22), ${theme.swatchEnd})`,
          boxShadow: `0 0 28px ${theme.glow}`,
        }}
      >
        <div
          className="relative h-[68px] sm:h-[74px] w-full rounded-[9px] border border-white/35 overflow-hidden flex items-center justify-end pr-4"
          style={{
            background: `linear-gradient(180deg, ${theme.swatchStart} 0%, ${theme.swatchEnd} 100%)`,
            boxShadow: `inset 0 2px 10px rgba(255,255,255,0.28), inset 0 -6px 14px rgba(0,0,0,0.25)`,
          }}
        >
          {/* Specular top glint */}
          <div
            aria-hidden="true"
            className="absolute inset-x-2 top-1 h-3 rounded-full bg-gradient-to-b from-white/25 to-transparent"
          />
          <span className="sr-only">Current target color is {theme.label}</span>
        </div>
      </div>

      {/* Progress label & 5-segment slim bar */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between mb-2">
          <span className="font-display text-[19px] font-bold tracking-[0.06em] text-zinc-100 uppercase tabular-nums leading-none">
            Progress: {progress} / {TARGET_PROGRESS_GOAL}
          </span>
          {progress >= TARGET_PROGRESS_GOAL && (
            <span className="font-mono text-[10px] text-emerald-300 uppercase">
              Complete
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={TARGET_PROGRESS_GOAL}>
          {segments.map((filled, idx) => (
            <div
              key={idx}
              className="h-[10px] rounded-full border transition-all duration-300"
              style={
                filled
                  ? {
                      background: `linear-gradient(90deg, ${theme.swatchStart}, ${theme.swatchEnd})`,
                      borderColor: theme.border,
                      boxShadow: `0 0 10px ${theme.glow}`,
                    }
                  : {
                      background: 'rgba(12, 13, 18, 0.7)',
                      borderColor: 'rgba(255, 255, 255, 0.22)',
                    }
              }
            />
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <button
        type="button"
        onClick={onConfirmSelected}
        className={`w-full text-left font-mono text-[11px] tracking-[0.06em] uppercase pt-1 transition-colors cursor-pointer whitespace-nowrap truncate ${
          selectedIsMatch
            ? 'text-zinc-100 hover:text-white'
            : 'text-zinc-400 hover:text-zinc-200'
        }`}
        title={
          selectedIsMatch
            ? 'Confirm selected matching card to advance progress'
            : 'Select a matching card to confirm'
        }
      >
        {selectedIsMatch
          ? `Confirm target / crewmate task [${theme.glyph}]`
          : 'Confirm target / crewmate task'}
      </button>
    </section>
  );
}
