import { PowerUpState } from '../game/types';

interface PowerUpModuleProps {
  powerUps: PowerUpState;
  onToggleScan: () => void;
  onToggleDeflect: () => void;
}

export function PowerUpModule({
  powerUps,
  onToggleScan,
  onToggleDeflect,
}: PowerUpModuleProps) {
  const { scan, deflect } = powerUps;
  const scanActive = scan.status === 'ACTIVE';
  const scanReady = scan.status === 'READY';
  const deflectArmed = deflect.armed;
  const deflectReady = deflect.status === 'READY';

  return (
    <div className="flex flex-col items-center w-full max-w-[460px] mx-auto select-none">
      {/* Top SLOT 1 / SLOT 2 bracket label matching reference */}
      <div className="relative flex items-center justify-center w-full mb-1.5 px-8">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/25 to-white/35" />
        <span className="px-3 font-display text-[11px] font-semibold tracking-[0.14em] text-zinc-300/90 uppercase whitespace-nowrap">
          Slot 1 / Slot 2
        </span>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-white/25 to-white/35" />
      </div>

      {/* Main Split Chamfered Frame */}
      <div className="relative grid grid-cols-[1fr_auto_1fr] items-stretch w-full min-h-[104px] rounded-xl overflow-visible">
        {/* Left glowing red frame line */}
        <button
          type="button"
          onClick={onToggleScan}
          className={`group relative clip-chamfer-left flex flex-col items-start justify-center pl-6 pr-4 py-4 text-left border transition-all duration-150 cursor-pointer active:scale-[0.98] ${
            scanActive
              ? 'bg-gradient-to-r from-[#2c121a]/95 to-[#22101d]/95 border-[#ff3b5c]/80 shadow-[0_0_24px_rgba(255,29,68,0.32)]'
              : scanReady
                ? 'bg-gradient-to-r from-[#201218]/92 to-[#19101a]/92 border-[#ff3b5c]/40 hover:border-[#ff3b5c]/75'
                : 'bg-[#15141a]/88 border-white/10 opacity-75'
          }`}
          title="Scan reveals incoming card color and exposes decoy traps (Q)"
        >
          {/* Decorative chamfer rim notch */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-5 right-3 h-[2px] bg-gradient-to-r from-[#ff3b5c]/90 via-[#ff3b5c]/50 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-5 right-3 h-[2px] bg-gradient-to-r from-[#ff3b5c]/70 to-transparent"
          />

          <span className="font-display text-[11px] font-semibold tracking-[0.09em] text-zinc-300/80 uppercase leading-none">
            Power-Up:
          </span>
          <span className="mt-1 font-display text-[24px] font-bold tracking-[0.06em] text-white uppercase leading-none">
            Scan
          </span>
          <span
            className={`mt-1.5 font-mono text-[11px] tracking-[0.06em] uppercase whitespace-nowrap ${
              scanActive
                ? 'text-rose-300'
                : scanReady
                  ? 'text-amber-300'
                  : 'text-zinc-500'
            }`}
          >
            {scanActive
              ? '// Active'
              : scanReady
                ? `// Ready (${scan.charges})`
                : `// Recharge ${scan.cooldownSeconds}s`}
          </span>
        </button>

        {/* Center Split Icon Emblem (matches red-to-violet split box in screenshot) */}
        <div className="relative z-10 flex items-center justify-center w-[92px] sm:w-[100px] -mx-1 my-2 rounded-lg overflow-hidden border border-white/25 shadow-[0_0_26px_rgba(0,0,0,0.65)]">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,30,68,0.46) 0%, rgba(180,35,105,0.45) 49%, rgba(139,92,246,0.48) 100%)',
            }}
          />
          {/* Subtle glowing outer bevel */}
          <div
            aria-hidden="true"
            className="absolute inset-[2px] rounded-md border border-white/20"
          />
          <svg
            viewBox="0 0 64 64"
            className="relative w-12 h-12 sm:w-14 sm:h-14"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="splitIconGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ff94a8" />
                <stop offset="50%" stopColor="#f5d0fe" />
                <stop offset="100%" stopColor="#c4b5fd" />
              </linearGradient>
            </defs>
            {/* Top descending arrow */}
            <path
              d="M27 8h10v13h6L32 34 21 21h6V8z"
              fill="url(#splitIconGrad)"
            />
            {/* Horizontal deflector bar */}
            <rect x="13" y="34" width="38" height="3.5" rx="1.5" fill="url(#splitIconGrad)" />
            {/* Three diverging lower arrows */}
            <path
              d="M32 39v15m0 0-4.5-4.5M32 54l4.5-4.5"
              stroke="url(#splitIconGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M24 39l-11 11m0 0h5.5m-5.5 0v-5.5"
              stroke="#ffa0b2"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M40 39l11 11m0 0h-5.5m5.5 0v-5.5"
              stroke="#c4b5fd"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>

        {/* Right glowing indigo/violet Deflect slot */}
        <button
          type="button"
          onClick={onToggleDeflect}
          className={`group relative clip-chamfer-right flex flex-col items-start justify-center pl-5 pr-6 py-4 text-left border transition-all duration-150 cursor-pointer active:scale-[0.98] ${
            deflectArmed
              ? 'bg-gradient-to-l from-[#2c2155]/95 to-[#22173e]/95 border-[#a78bfa] shadow-[0_0_26px_rgba(139,92,246,0.45)]'
              : deflectReady
                ? 'bg-gradient-to-l from-[#201c3a]/92 to-[#19162d]/92 border-[#8b5cf6]/55 hover:border-[#a78bfa]/85 shadow-[0_0_18px_rgba(124,58,237,0.18)]'
                : 'bg-[#15141a]/88 border-white/10 opacity-75'
          }`}
          title="Deflect blocks the next Dumpster Dive forced swap (E)"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-3 right-5 h-[2px] bg-gradient-to-l from-[#8b5cf6]/95 via-[#8b5cf6]/55 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-3 right-5 h-[2px] bg-gradient-to-l from-[#8b5cf6]/75 to-transparent"
          />

          <span className="font-display text-[11px] font-semibold tracking-[0.09em] text-zinc-300/80 uppercase leading-none">
            Power-Up:
          </span>
          <span className="mt-1 font-display text-[24px] font-bold tracking-[0.06em] text-white uppercase leading-none">
            Deflect
          </span>
          <span
            className={`mt-1.5 font-mono text-[11px] tracking-[0.06em] uppercase whitespace-nowrap ${
              deflectArmed
                ? 'text-violet-200'
                : deflectReady
                  ? 'text-violet-300'
                  : 'text-zinc-500'
            }`}
          >
            {deflectArmed
              ? '// Armed'
              : deflectReady
                ? '// Ready'
                : `// Recharge ${deflect.cooldownSeconds}s`}
          </span>
        </button>
      </div>
    </div>
  );
}
