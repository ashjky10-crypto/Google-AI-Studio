import { useState } from 'react';
import { AlertTriangle, FileText, User } from 'lucide-react';
import { RingNode } from '../game/types';

interface DumpsterDivePanelProps {
  nodes: RingNode[];
  isDiving: boolean;
  diveCount: number;
  lastEventText: string;
  onTriggerDive: () => void;
}

export function DumpsterDivePanel({
  nodes,
  isDiving,
  diveCount,
  lastEventText,
  onTriggerDive,
}: DumpsterDivePanelProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <section
      aria-label="Dumpster Dive Ring"
      className="hud-panel relative rounded-2xl border border-white/15 p-4 sm:p-5 shadow-[0_18px_40px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-hidden w-full max-w-[330px] lg:max-w-none"
      style={{
        boxShadow: isDiving
          ? '0 0 28px rgba(255, 29, 68, 0.28), inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 18px 40px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      {/* Subtle inner corner highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(255, 29, 68, 0.14), transparent 62%)',
        }}
      />

      {/* Header */}
      <div className="relative flex items-center justify-between gap-2 mb-1">
        <h2 className="font-display text-[20px] font-bold tracking-[0.06em] text-zinc-100 uppercase leading-none">
          Dumpster Dive
        </h2>
        <span className="font-mono text-[10px] tracking-[0.08em] text-zinc-400 tabular-nums">
          CYCLE #{diveCount}
        </span>
      </div>

      {/* Rotating 8-Node Schematic Ring */}
      <div className="relative mx-auto my-2 flex items-center justify-center w-[216px] h-[216px] sm:w-[228px] sm:h-[228px]">
        {/* Outer rotating double circle schematic */}
        <svg
          viewBox="0 0 220 220"
          className={`absolute inset-0 w-full h-full pointer-events-none ${
            isDiving ? 'animate-ring-fast' : 'animate-ring-slow'
          }`}
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="84"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
          />
          <circle
            cx="110"
            cy="110"
            r="68"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
          <circle
            cx="110"
            cy="110"
            r="52"
            fill="none"
            stroke="rgba(255,29,68,0.32)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          {/* Radial connector spokes */}
          {nodes.map((node) => {
            const rad = (node.angleDeg * Math.PI) / 180;
            const x1 = 110 + Math.cos(rad) * 52;
            const y1 = 110 + Math.sin(rad) * 52;
            const x2 = 110 + Math.cos(rad) * 68;
            const y2 = 110 + Math.sin(rad) * 68;
            return (
              <line
                key={node.id}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={
                  node.role === 'alert'
                    ? 'rgba(255,41,77,0.65)'
                    : 'rgba(255,255,255,0.16)'
                }
                strokeWidth="1.2"
              />
            );
          })}
        </svg>

        {/* Inner subtle mini card silhouettes rotating opposite direction */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 w-full h-full pointer-events-none animate-ring-reverse"
          aria-hidden="true"
        >
          {[0, 90, 180, 270].map((deg) => {
            const rad = ((deg - 45) * Math.PI) / 180;
            const cx = 110 + Math.cos(rad) * 42;
            const cy = 110 + Math.sin(rad) * 42;
            return (
              <g
                key={deg}
                transform={`translate(${cx}, ${cy}) rotate(${deg + 45})`}
                opacity={isDiving ? 0.9 : 0.48}
              >
                <rect
                  x="-7"
                  y="-10"
                  width="14"
                  height="20"
                  rx="2"
                  fill="rgba(255, 29, 68, 0.14)"
                  stroke="rgba(255, 70, 96, 0.55)"
                  strokeWidth="1"
                />
              </g>
            );
          })}
        </svg>

        {/* Interactive Node Icons positioned on outer ring */}
        {nodes.map((node) => {
          const rad = (node.angleDeg * Math.PI) / 180;
          const xPct = 50 + Math.cos(rad) * 38.5;
          const yPct = 50 + Math.sin(rad) * 38.5;
          const isSelected = selectedNodeId === node.id;
          const isAlert = node.role === 'alert';
          const isNeighbor =
            node.role === 'neighbor-out' || node.role === 'neighbor-in';

          return (
            <button
              key={node.id}
              type="button"
              onClick={() =>
                setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
              }
              title={isAlert ? 'Dumpster dive relay node' : `${node.handle} · ${node.status}`}
              aria-label={isAlert ? 'Alert relay node' : `Inspect ${node.handle}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-md border transition-transform duration-150 cursor-pointer hover:scale-110 ${
                isAlert
                  ? 'w-7 h-7 bg-[#2a1116] border-rose-500/80 text-rose-400 shadow-[0_0_12px_rgba(255,29,68,0.45)]'
                  : isSelected
                    ? 'w-7 h-7 bg-zinc-800 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                    : isNeighbor
                      ? 'w-7 h-7 bg-[#1b1c23] border-amber-400/50 text-zinc-200'
                      : 'w-7 h-7 bg-[#181920] border-white/25 text-zinc-300'
              }`}
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
            >
              {isAlert ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : isNeighbor ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
            </button>
          );
        })}

        {/* Center Iconic Alert Box — interactive manual swap trigger */}
        <button
          type="button"
          onClick={onTriggerDive}
          className={`relative z-10 px-3.5 py-2.5 rounded-lg border text-center cursor-pointer transition-all duration-150 active:scale-95 ${
            isDiving
              ? 'border-[#ff3355] bg-[#361119]/95 shadow-[0_0_24px_rgba(255,29,68,0.65)]'
              : 'border-[#ff3a5c]/90 bg-[#2a1117]/92 hover:bg-[#3a141d] shadow-[0_0_18px_rgba(255,29,68,0.4)]'
          }`}
          title="Click to trigger an instant Dumpster Dive card swap"
        >
          <span className="block font-display text-[13px] font-bold tracking-[0.07em] text-zinc-100 leading-tight uppercase whitespace-nowrap">
            Alert: Dumpster Dive
          </span>
          <span className="block font-display text-[12px] font-semibold tracking-[0.08em] text-rose-200 leading-tight uppercase whitespace-nowrap mt-0.5">
            {isDiving ? 'Swapping Cards Now' : 'Swap In Progress'}
          </span>
        </button>
      </div>

      {/* Footer Metadata (updates when a ring node is inspected) */}
      <div className="relative pt-1 flex items-center justify-between gap-2 min-h-[18px]">
        {selectedNode ? (
          <p className="font-mono text-[10px] tracking-[0.06em] text-amber-300 truncate uppercase">
            {selectedNode.role === 'alert'
              ? 'Relay · Forced swap node'
              : `${selectedNode.handle} · ${selectedNode.status} · ${selectedNode.matchesHeld} held`}
          </p>
        ) : (
          <p
            className="font-mono text-[10px] tracking-[0.07em] text-zinc-300/80 uppercase truncate"
            title={lastEventText}
          >
            {isDiving ? 'Ring rotating // forced trade' : 'Cards swapping // discard pile'}
          </p>
        )}
      </div>
    </section>
  );
}
