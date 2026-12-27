export type CardColor = 'RED' | 'MAGENTA' | 'PLUM' | 'VIOLET' | 'CRIMSON';

export type GameState = 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export interface TacticalCard {
  id: string;
  color: CardColor;
  rankTopLeft: string;
  rankBottomLeft: string;
  rankTopRight: string;
  rankBottomRight: string;
  /** Some incoming/shuffled cards can be flagged as saboteur decoys (exposed by SCAN). */
  isDecoy?: boolean;
  /** Power pips displayed on the lower card metadata strip. */
  pips: number;
  /** Normalized bar lengths (0..1) for the 3 micro data bars on the card. */
  stats: [number, number, number];
}

export interface RingNode {
  id: string;
  handle: string;
  role: 'player' | 'neighbor-out' | 'neighbor-in' | 'agent' | 'alert';
  angleDeg: number;
  status: 'LINKED' | 'READY' | 'SWAPPING' | 'ALERT' | 'DEFLECTED';
  matchesHeld: number;
  lastAction: string;
}

export type PowerUpStatus = 'ACTIVE' | 'READY' | 'COOLDOWN';

export interface PowerUpState {
  scan: {
    status: PowerUpStatus;
    charges: number;
    cooldownSeconds: number;
  };
  deflect: {
    status: PowerUpStatus;
    charges: number;
    cooldownSeconds: number;
    /** True while actively shielding the current swap/dive cycle. */
    armed: boolean;
  };
}

export interface FeedLogEntry {
  id: string;
  timestamp: string;
  text: string;
  tone: 'neutral' | 'match' | 'alert' | 'deflect' | 'scan';
}

export interface GameStats {
  bestScore: number;
  tasksCompleted: number;
  winStreak: number;
  totalConfirmed: number;
  totalPassed: number;
  totalDeflected: number;
}

export interface ColorTheme {
  id: CardColor;
  label: string;
  /** Short accessible symbol to pair with hue. */
  glyph: string;
  swatchStart: string;
  swatchEnd: string;
  border: string;
  glow: string;
  glowSoft: string;
  cardBgTop: string;
  cardBgBottom: string;
  faceTop: string;
  faceBottom: string;
  ribbonBg: string;
}
