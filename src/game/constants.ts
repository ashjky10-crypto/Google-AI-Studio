import { CardColor, ColorTheme, GameStats } from './types';

export const ROUND_DURATION_SECONDS = 20;
export const TARGET_PROGRESS_GOAL = 5;
export const MAX_STRIKES = 3;

export const TABLE_BG_URL = '/src/assets/images/table_carbon_bg_1798353658899.jpg';
export const AVATAR_PHANTOM_URL = '/src/assets/images/avatar_phantom_1798353659062.jpg';
export const AVATAR_VORTEX_URL = '/src/assets/images/avatar_vortex_1798353659315.jpg';

export const COLOR_THEMES: Record<CardColor, ColorTheme> = {
  RED: {
    id: 'RED',
    label: 'RED',
    glyph: '◆',
    swatchStart: '#ff2b51',
    swatchEnd: '#e60f36',
    border: '#ff4264',
    glow: 'rgba(255, 29, 68, 0.55)',
    glowSoft: 'rgba(255, 29, 68, 0.22)',
    cardBgTop: '#3c141f',
    cardBgBottom: '#1c0b10',
    faceTop: '#ff234a',
    faceBottom: '#e10b33',
    ribbonBg: '#3c121b',
  },
  VIOLET: {
    id: 'VIOLET',
    label: 'VIOLET',
    glyph: '▲',
    swatchStart: '#9333ea',
    swatchEnd: '#5b21b6',
    border: '#a855f7',
    glow: 'rgba(147, 51, 234, 0.52)',
    glowSoft: 'rgba(147, 51, 234, 0.2)',
    cardBgTop: '#26143b',
    cardBgBottom: '#140b20',
    faceTop: '#8b3dff',
    faceBottom: '#5a21b5',
    ribbonBg: '#27123d',
  },
  MAGENTA: {
    id: 'MAGENTA',
    label: 'MAGENTA',
    glyph: '●',
    swatchStart: '#ec4899',
    swatchEnd: '#9d174d',
    border: '#f472b6',
    glow: 'rgba(219, 39, 119, 0.5)',
    glowSoft: 'rgba(219, 39, 119, 0.2)',
    cardBgTop: '#35112a',
    cardBgBottom: '#180915',
    faceTop: '#d62479',
    faceBottom: '#8f134f',
    ribbonBg: '#321024',
  },
  PLUM: {
    id: 'PLUM',
    label: 'PLUM',
    glyph: '■',
    swatchStart: '#a21caf',
    swatchEnd: '#6b1548',
    border: '#c026d3',
    glow: 'rgba(162, 28, 175, 0.45)',
    glowSoft: 'rgba(162, 28, 175, 0.18)',
    cardBgTop: '#2f1224',
    cardBgBottom: '#150912',
    faceTop: '#9d245d',
    faceBottom: '#5d1437',
    ribbonBg: '#290f1f',
  },
  CRIMSON: {
    id: 'CRIMSON',
    label: 'CRIMSON',
    glyph: '⬢',
    swatchStart: '#dc2626',
    swatchEnd: '#7f1d1d',
    border: '#ef4444',
    glow: 'rgba(220, 38, 38, 0.46)',
    glowSoft: 'rgba(220, 38, 38, 0.18)',
    cardBgTop: '#321116',
    cardBgBottom: '#16080b',
    faceTop: '#a61c2b',
    faceBottom: '#650f19',
    ribbonBg: '#2b0e13',
  },
};

export const ALL_COLORS: CardColor[] = ['RED', 'VIOLET', 'MAGENTA', 'PLUM', 'CRIMSON'];

/** Order of Target Colors across successive sectors/tasks. */
export const TARGET_SEQUENCE: CardColor[] = ['RED', 'VIOLET', 'MAGENTA', 'CRIMSON', 'PLUM'];

export const INITIAL_STATS: GameStats = {
  bestScore: 0,
  tasksCompleted: 0,
  winStreak: 0,
  totalConfirmed: 0,
  totalPassed: 0,
  totalDeflected: 0,
};

export const STORAGE_KEYS = {
  stats: 'deaddrop_stats_v1',
  muted: 'deaddrop_muted_v1',
};

export const RING_AGENTS = [
  { id: 'n-top', handle: '@CIPHER_02', role: 'agent' as const, angleDeg: -90 },
  { id: 'n-tr', handle: '@NOVA_03', role: 'agent' as const, angleDeg: -45 },
  { id: 'n-right', handle: 'ALERT', role: 'alert' as const, angleDeg: 0 },
  { id: 'n-br', handle: '@VORTEX_404', role: 'neighbor-in' as const, angleDeg: 45 },
  { id: 'n-bottom', handle: 'ALERT', role: 'alert' as const, angleDeg: 90 },
  { id: 'n-bl', handle: '@PHANTOM_07', role: 'neighbor-out' as const, angleDeg: 135 },
  { id: 'n-left', handle: 'ALERT', role: 'alert' as const, angleDeg: 180 },
  { id: 'n-tl', handle: '@SPECTRE_05', role: 'agent' as const, angleDeg: -135 },
];
