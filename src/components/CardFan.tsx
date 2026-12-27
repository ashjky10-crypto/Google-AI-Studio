import { AlertTriangle, Cpu, PenTool, Settings, Shield } from 'lucide-react';
import { COLOR_THEMES } from '../game/constants';
import { CardColor, TacticalCard } from '../game/types';

interface CardFanProps {
  cards: TacticalCard[];
  selectedIndex: number;
  targetColor: CardColor;
  scanActive: boolean;
  deflectArmed: boolean;
  animatingOutIndex: number | null;
  animatingInIndex: number | null;
  onSelectCard: (index: number) => void;
  onConfirmCard: (index: number) => void;
  onPassCard: (index: number) => void;
}

const FAN_LAYOUT = [
  { angle: -24, x: -168, y: 54 },
  { angle: -12, x: -88, y: 18 },
  { angle: 0, x: 0, y: 0 },
  { angle: 12, x: 88, y: 18 },
  { angle: 24, x: 168, y: 54 },
];

export function CardFan({
  cards,
  selectedIndex,
  targetColor,
  scanActive,
  deflectArmed,
  animatingOutIndex,
  animatingInIndex,
  onSelectCard,
  onConfirmCard,
  onPassCard,
}: CardFanProps) {
  const targetTheme = COLOR_THEMES[targetColor];

  return (
    <div
      className="relative flex items-center justify-center w-full h-[360px] sm:h-[400px] lg:h-[430px] select-none"
      aria-label="Your tactical card hand"
    >
      {/* Ambient radiant glow behind the center hand */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[340px] rounded-full blur-3xl transition-colors duration-500 animate-glow-breathe"
        style={{
          background: deflectArmed
            ? 'radial-gradient(circle, rgba(139,92,246,0.42) 0%, rgba(255,29,68,0.18) 55%, transparent 75%)'
            : `radial-gradient(circle, ${targetTheme.glow} 0%, transparent 72%)`,
          opacity: 0.55,
        }}
      />

      {/* Fanned Cards */}
      <div className="relative w-[220px] h-[320px] sm:w-[238px] sm:h-[346px] scale-[0.72] sm:scale-[0.88] lg:scale-100 transition-transform">
        {cards.map((card, idx) => {
          const theme = COLOR_THEMES[card.color];
          const pose = FAN_LAYOUT[idx] ?? FAN_LAYOUT[2];
          const isSelected = idx === selectedIndex;
          const isMatch = card.color === targetColor;
          const isDecoyRevealed = Boolean(card.isDecoy && scanActive);
          const isOut = animatingOutIndex === idx;
          const isIn = animatingInIndex === idx;

          // Center card sits highest; selected card lifts cleanly above neighbors
          const zIndex = isSelected ? 40 : 10 + (2 - Math.abs(idx - 2)) * 5 + idx;
          const transform = isSelected
            ? `translate(${pose.x * 0.88}px, ${pose.y - 28}px) rotate(${pose.angle * 0.35}deg) scale(1.06)`
            : `translate(${pose.x}px, ${pose.y + 8}px) rotate(${pose.angle}deg) scale(0.92)`;

          return (
            <div
              key={card.id}
              style={{
                zIndex,
                transform: isOut || isIn ? undefined : transform,
              }}
              className={`absolute inset-0 transition-transform duration-200 ease-out origin-bottom ${
                isOut ? 'animate-pass-out' : isIn ? 'animate-pass-in' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (isSelected) {
                    if (isMatch) {
                      onConfirmCard(idx);
                    } else {
                      onPassCard(idx);
                    }
                  } else {
                    onSelectCard(idx);
                  }
                }}
                onDoubleClick={() => {
                  if (isMatch) onConfirmCard(idx);
                  else onPassCard(idx);
                }}
                aria-label={`${theme.label} card ${card.rankTopLeft}${card.rankBottomLeft}${
                  isMatch ? ', matches target color' : ''
                }${isDecoyRevealed ? ', decoy trap detected' : ''}`}
                aria-pressed={isSelected}
                className="group relative w-full h-full rounded-[16px] p-[1.5px] cursor-pointer text-left focus-visible:outline-amber-400"
                style={{
                  background: isSelected
                    ? isDecoyRevealed
                      ? 'linear-gradient(180deg, #fbbf24 0%, #92400e 100%)'
                      : `linear-gradient(180deg, ${theme.border} 0%, rgba(255,255,255,0.28) 50%, ${theme.swatchEnd} 100%)`
                    : 'linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.08) 100%)',
                  boxShadow: isSelected
                    ? isDecoyRevealed
                      ? '0 0 34px rgba(245, 158, 11, 0.55), 0 24px 42px rgba(0,0,0,0.75)'
                      : `0 0 38px ${theme.glow}, 0 24px 44px rgba(0,0,0,0.75)`
                    : '0 14px 28px rgba(0,0,0,0.65)',
                }}
              >
                {/* Inner Dark Glass Card Body */}
                <div
                  className="relative w-full h-full rounded-[14.5px] overflow-hidden flex flex-col justify-between p-2.5 sm:p-3"
                  style={{
                    background: `linear-gradient(180deg, ${theme.cardBgTop}ee 0%, ${theme.cardBgBottom}f5 100%)`,
                  }}
                >
                  {/* Scan laser sweep when active */}
                  {scanActive && isSelected && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-rose-200/25 to-transparent animate-scan-sweep z-20"
                    />
                  )}

                  {/* Deflect translucent shield outline on active card */}
                  {deflectArmed && isSelected && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1 rounded-[11px] border border-violet-300/75 shadow-[inset_0_0_24px_rgba(139,92,246,0.35)] z-20 flex items-start justify-center pt-1.5"
                    >
                      <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.1em] text-violet-200 bg-violet-950/80 px-2 py-0.5 rounded uppercase">
                        <Shield className="w-2.5 h-2.5" /> Shielded
                      </span>
                    </div>
                  )}

                  {/* Top Corner Indices + Prominent Glowing Inner Swatch Face */}
                  <div className="relative flex-1 flex items-stretch gap-1.5">
                    {/* Top-left stacked index */}
                    <div className="flex flex-col items-center justify-start w-5 shrink-0 pt-0.5 font-display font-bold text-[18px] leading-[0.95] text-zinc-100/90 tabular-nums">
                      <span>{card.rankTopLeft}</span>
                      <span>{card.rankBottomLeft}</span>
                    </div>

                    {/* Central beveled chamfered glowing color face */}
                    <div
                      className="relative flex-1 rounded-[10px] border border-white/25 overflow-hidden"
                      style={{
                        background: `linear-gradient(180deg, ${theme.faceTop} 0%, ${theme.faceBottom} 100%)`,
                        boxShadow: isSelected
                          ? `inset 0 2px 14px rgba(255,255,255,0.28), 0 0 22px ${theme.glow}`
                          : 'inset 0 2px 10px rgba(255,255,255,0.12)',
                      }}
                    >
                      {/* Inner chamfer corner accent notches */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-[5px] rounded-[7px] border border-white/20 pointer-events-none"
                      />
                      {/* Subtle frosted diagonal gloss */}
                      <div
                        aria-hidden="true"
                        className="absolute -inset-x-6 -top-8 h-24 rotate-[-14deg] bg-gradient-to-b from-white/18 to-transparent pointer-events-none"
                      />

                      {/* Decoy warning revealed by Scan */}
                      {isDecoyRevealed && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-2 text-center">
                          <AlertTriangle className="w-7 h-7 text-amber-300 mb-1" />
                          <span className="font-mono text-[10px] font-bold tracking-[0.08em] text-amber-200 uppercase">
                            Decoy Trap
                          </span>
                          <span className="font-sans text-[10px] text-amber-100/80 mt-0.5">
                            Pass to neighbor
                          </span>
                        </div>
                      )}

                      {/* Unselected dimmed veil so center focus pops */}
                      {!isSelected && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-black/28 pointer-events-none"
                        />
                      )}
                    </div>

                    {/* Top-right stacked index */}
                    <div className="flex flex-col items-center justify-start w-5 shrink-0 pt-0.5 font-display font-bold text-[18px] leading-[0.95] text-zinc-100/90 tabular-nums">
                      <span>{card.rankTopRight}</span>
                      <span>{card.rankBottomRight}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-2 h-px w-full bg-white/15" />

                  {/* Bottom Tactical Module Metadata Strip (matching screenshot) */}
                  <div className="space-y-1.5 pb-0.5">
                    {/* Hex + 3 color pips row */}
                    <div className="flex items-center gap-1.5">
                      <span
                        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm text-[9px] font-bold"
                        style={{
                          backgroundColor: theme.faceTop,
                          color: '#fff',
                        }}
                        aria-hidden="true"
                      >
                        {theme.glyph}
                      </span>
                      {[0, 1, 2].map((pip) => (
                        <span
                          key={pip}
                          className="h-2.5 w-2.5 rounded-[2px] border border-white/20"
                          style={{
                            backgroundColor:
                              pip < card.pips - 1
                                ? `${theme.faceTop}dd`
                                : 'rgba(255,255,255,0.08)',
                          }}
                        />
                      ))}
                      <span className="ml-auto font-mono text-[9px] tracking-[0.06em] text-zinc-300/75 uppercase">
                        {isSelected ? `#${idx + 1}` : theme.label}
                      </span>
                    </div>

                    {/* 3 micro hardware bars with crisp icons */}
                    <div className="grid grid-cols-[12px_1fr] items-center gap-1.5">
                      <Cpu className="w-2.5 h-2.5 text-zinc-400" aria-hidden="true" />
                      <div className="h-[3px] rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-zinc-400/70"
                          style={{ width: `${Math.round(card.stats[0] * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-[12px_1fr] items-center gap-1.5">
                      <PenTool className="w-2.5 h-2.5 text-zinc-400" aria-hidden="true" />
                      <div className="h-[3px] rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-zinc-400/70"
                          style={{ width: `${Math.round(card.stats[1] * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-[12px_1fr] items-center gap-1.5">
                      <Settings className="w-2.5 h-2.5 text-zinc-400" aria-hidden="true" />
                      <div className="h-[3px] rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-zinc-400/70"
                          style={{ width: `${Math.round(card.stats[2] * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </button>

              {/* Signature Glowing Overlay Ribbon on Active Card */}
              {isSelected && (
                <button
                  type="button"
                  onClick={() =>
                    isMatch && !isDecoyRevealed
                      ? onConfirmCard(idx)
                      : onPassCard(idx)
                  }
                  className="absolute -right-8 sm:-right-12 bottom-[74px] z-50 px-3.5 py-1.5 rounded-md border font-display text-[13px] font-bold tracking-[0.09em] uppercase whitespace-nowrap cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95"
                  style={
                    isDecoyRevealed
                      ? {
                          background: 'rgba(69, 26, 3, 0.94)',
                          borderColor: '#fbbf24',
                          color: '#fef3c7',
                          boxShadow: '0 0 20px rgba(245, 158, 11, 0.55)',
                        }
                      : isMatch
                        ? {
                            background: 'rgba(62, 16, 26, 0.94)',
                            borderColor: theme.border,
                            color: '#ffe4e6',
                            boxShadow: `0 0 22px ${theme.glow}`,
                          }
                        : {
                            background: 'rgba(24, 24, 32, 0.94)',
                            borderColor: 'rgba(245, 158, 11, 0.65)',
                            color: '#fde68a',
                            boxShadow: '0 0 18px rgba(245, 158, 11, 0.25)',
                          }
                  }
                >
                  {isDecoyRevealed
                    ? `Decoy // Pass Out`
                    : isMatch
                      ? `Target Match // ${theme.label}`
                      : `Pass Card // ${theme.label}`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
