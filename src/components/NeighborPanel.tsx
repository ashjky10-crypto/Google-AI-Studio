import { ArrowLeft, ArrowRight, Eye, EyeOff, User } from 'lucide-react';
import { COLOR_THEMES } from '../game/constants';
import { TacticalCard } from '../game/types';

interface NeighborPanelProps {
  direction: 'out' | 'in';
  title: string;
  handle: string;
  subtitle: string;
  avatarUrl: string;
  /** For incoming neighbor preview panel */
  incomingCard?: TacticalCard;
  scanActive?: boolean;
  /** For outgoing neighbor pass button */
  canAct: boolean;
  hintLabel?: string;
  onAction: () => void;
}

export function NeighborPanel({
  direction,
  title,
  handle,
  subtitle,
  avatarUrl,
  incomingCard,
  scanActive = false,
  canAct,
  hintLabel,
  onAction,
}: NeighborPanelProps) {
  const isOut = direction === 'out';
  const incomingTheme = incomingCard ? COLOR_THEMES[incomingCard.color] : null;

  return (
    <button
      type="button"
      onClick={onAction}
      disabled={!canAct}
      className={`group relative w-full text-left cursor-pointer transition-transform duration-150 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed select-none ${
        isOut ? 'max-w-[335px]' : 'max-w-[310px]'
      }`}
    >
      {/* Top tab header angled border accent */}
      <div className="relative flex items-center justify-between px-4 pt-2 pb-1">
        <span
          className="font-display text-[13px] font-bold tracking-[0.08em] uppercase whitespace-nowrap"
          style={{ color: '#f5d07a' }}
        >
          {title}
        </span>
        {hintLabel && (
          <span className="font-mono text-[10px] tracking-[0.06em] text-amber-200/80 uppercase whitespace-nowrap flex items-center gap-1">
            {isOut ? (
              <>
                <ArrowLeft className="w-3 h-3" /> {hintLabel}
              </>
            ) : (
              <>
                {hintLabel} <ArrowRight className="w-3 h-3" />
              </>
            )}
          </span>
        )}
      </div>

      {/* Stepped Chamfered Gold/Amber Frame Container */}
      <div
        className={`relative p-[1.5px] ${
          isOut ? 'clip-neighbor-out' : 'clip-neighbor-in'
        }`}
        style={{
          background:
            'linear-gradient(135deg, rgba(251,191,36,0.95) 0%, rgba(217,119,6,0.45) 45%, rgba(251,191,36,0.88) 100%)',
          boxShadow: '0 0 22px rgba(245, 158, 11, 0.22)',
        }}
      >
        {/* Inner translucent dark charcoal surface */}
        <div
          className={`relative flex items-center gap-3 px-4 py-3 ${
            isOut ? 'clip-neighbor-out' : 'clip-neighbor-in'
          } bg-gradient-to-b from-[#23211b]/95 to-[#161517]/95 group-hover:from-[#2b271e]/95 transition-colors`}
        >
          {/* Hooded Avatar Badge */}
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-white/25 bg-[#121318] shrink-0 flex items-center justify-center">
            <img
              src={avatarUrl}
              alt={`${handle} avatar`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <User className="w-5 h-5 text-zinc-300 absolute -z-0" aria-hidden="true" />
          </div>

          {/* Handle & feed line */}
          <div className="min-w-0 flex-1">
            {isOut ? (
              <>
                <div className="font-mono text-[10px] tracking-[0.06em] text-zinc-300/85 uppercase truncate">
                  {subtitle}
                </div>
                <div className="font-display text-[21px] font-bold tracking-[0.05em] text-white leading-tight truncate">
                  {handle}
                </div>
              </>
            ) : (
              <>
                <div className="font-display text-[20px] font-bold tracking-[0.05em] text-white leading-tight truncate">
                  {handle}
                </div>
                <div className="font-mono text-[10px] tracking-[0.06em] text-zinc-300/85 uppercase truncate">
                  {subtitle}
                </div>
              </>
            )}
          </div>

          {/* Live Incoming Preview Chip (for NEIGHBOR: IN) */}
          {!isOut && incomingCard && incomingTheme && (
            <div
              className="relative flex flex-col items-center justify-center w-10 h-12 rounded-md border shrink-0 overflow-hidden"
              style={
                scanActive
                  ? {
                      borderColor: incomingTheme.border,
                      background: `linear-gradient(180deg, ${incomingTheme.faceTop}, ${incomingTheme.faceBottom})`,
                      boxShadow: `0 0 12px ${incomingTheme.glow}`,
                    }
                  : {
                      borderColor: 'rgba(255,255,255,0.2)',
                      background: 'rgba(18, 19, 25, 0.9)',
                    }
              }
              title={
                scanActive
                  ? `Scanned incoming: ${incomingTheme.label}${
                      incomingCard.isDecoy ? ' (DECOY)' : ''
                    }`
                  : 'Incoming card encrypted — activate Scan to reveal'
              }
            >
              {scanActive ? (
                <>
                  <Eye className="w-3 h-3 text-white/90" />
                  <span className="font-mono text-[8px] font-bold text-white uppercase mt-0.5 leading-none">
                    {incomingCard.isDecoy ? '!' : incomingTheme.glyph}
                  </span>
                </>
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-zinc-500" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stepped decorative outer gold corner ticks (matching reference) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute ${
          isOut ? 'top-0 left-0 w-24' : 'top-0 right-0 w-20'
        } h-[2px] bg-amber-300/90 shadow-[0_0_8px_rgba(251,191,36,0.7)]`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute ${
          isOut ? 'bottom-0 right-0 w-20' : 'bottom-0 left-0 w-20'
        } h-[2px] bg-amber-300/85 shadow-[0_0_8px_rgba(251,191,36,0.7)]`}
      />
    </button>
  );
}
