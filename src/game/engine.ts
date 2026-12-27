import {
  ALL_COLORS,
  INITIAL_STATS,
  RING_AGENTS,
  STORAGE_KEYS,
} from './constants';
import { CardColor, GameStats, RingNode, TacticalCard } from './types';

let cardCounter = 1;

function nextId(prefix = 'card'): string {
  cardCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${cardCounter}`;
}

function randItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function createCard(
  color: CardColor,
  overrides?: Partial<TacticalCard>
): TacticalCard {
  const rankPairs: Array<[string, string, string, string]> = [
    ['1', '2', '3', 'R'],
    ['1', '5', '2', 'A'],
    ['2', '4', '3', 'R'],
    ['1', '2', '3', '3'],
    ['2', '1', '4', 'K'],
    ['3', '0', '1', 'X'],
  ];
  const pair = randItem(rankPairs);
  return {
    id: nextId('c'),
    color,
    rankTopLeft: pair[0],
    rankBottomLeft: pair[1],
    rankTopRight: pair[2],
    rankBottomRight: pair[3],
    isDecoy: false,
    pips: 2 + Math.floor(Math.random() * 3),
    stats: [
      0.45 + Math.random() * 0.45,
      0.35 + Math.random() * 0.5,
      0.3 + Math.random() * 0.55,
    ],
    ...overrides,
  };
}

/**
 * Generates the signature initial 5-card hand faithfully mirroring the design screenshot:
 * Violet (1/2), Plum (1/5), Center Target Red (1/2 | 3/R), Magenta (3/R), Crimson (1/2 | 3/3).
 */
export function createInitialHand(): TacticalCard[] {
  return [
    createCard('VIOLET', {
      id: 'init-0',
      rankTopLeft: '1',
      rankBottomLeft: '2',
      rankTopRight: '2',
      rankBottomRight: 'V',
      pips: 2,
      stats: [0.68, 0.52, 0.4],
    }),
    createCard('PLUM', {
      id: 'init-1',
      rankTopLeft: '1',
      rankBottomLeft: '5',
      rankTopRight: '3',
      rankBottomRight: 'P',
      pips: 3,
      stats: [0.58, 0.72, 0.48],
    }),
    createCard('RED', {
      id: 'init-2',
      rankTopLeft: '1',
      rankBottomLeft: '2',
      rankTopRight: '3',
      rankBottomRight: 'R',
      pips: 4,
      stats: [0.84, 0.66, 0.54],
      isDecoy: false,
    }),
    createCard('MAGENTA', {
      id: 'init-3',
      rankTopLeft: '2',
      rankBottomLeft: '4',
      rankTopRight: '3',
      rankBottomRight: 'R',
      pips: 3,
      stats: [0.64, 0.5, 0.62],
    }),
    createCard('CRIMSON', {
      id: 'init-4',
      rankTopLeft: '1',
      rankBottomLeft: '2',
      rankTopRight: '3',
      rankBottomRight: '3',
      pips: 2,
      stats: [0.7, 0.44, 0.38],
    }),
  ];
}

export function createRandomHand(targetColor: CardColor): TacticalCard[] {
  const hand: TacticalCard[] = [];
  const otherColors = ALL_COLORS.filter((c) => c !== targetColor);
  for (let i = 0; i < 5; i += 1) {
    if (i === 2) {
      hand.push(createCard(targetColor, { isDecoy: false }));
    } else if (Math.random() < 0.28) {
      hand.push(createCard(targetColor, { isDecoy: Math.random() < 0.16 }));
    } else {
      hand.push(createCard(randItem(otherColors), { isDecoy: false }));
    }
  }
  return hand;
}

export function drawIncomingCard(targetColor: CardColor, sector: number): TacticalCard {
  const roll = Math.random();
  // Higher chance of target match so pacing stays rewarding and fast
  const matchChance = Math.max(0.38, 0.52 - sector * 0.03);
  if (roll < matchChance) {
    const decoyChance = sector >= 2 ? 0.18 : 0.08;
    return createCard(targetColor, {
      isDecoy: Math.random() < decoyChance,
    });
  }
  const otherColors = ALL_COLORS.filter((c) => c !== targetColor);
  return createCard(randItem(otherColors), { isDecoy: false });
}

export function createInitialRingNodes(): RingNode[] {
  return RING_AGENTS.map((a, idx) => ({
    id: a.id,
    handle: a.handle,
    role: a.role,
    angleDeg: a.angleDeg,
    status:
      a.role === 'alert'
        ? 'ALERT'
        : a.role === 'neighbor-out'
          ? 'LINKED'
          : a.role === 'neighbor-in'
            ? 'READY'
            : idx % 2 === 0
              ? 'SWAPPING'
              : 'LINKED',
    matchesHeld: a.role === 'alert' ? 0 : 1 + (idx % 3),
    lastAction:
      a.role === 'neighbor-out'
        ? 'Pass target linked'
        : a.role === 'neighbor-in'
          ? 'Incoming feed ready'
          : a.role === 'alert'
            ? 'Dumpster dive relay'
            : 'Cycling discard pile',
  }));
}

export function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.stats);
    if (!raw) return { ...INITIAL_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    return {
      bestScore: Number(parsed.bestScore) || 0,
      tasksCompleted: Number(parsed.tasksCompleted) || 0,
      winStreak: Number(parsed.winStreak) || 0,
      totalConfirmed: Number(parsed.totalConfirmed) || 0,
      totalPassed: Number(parsed.totalPassed) || 0,
      totalDeflected: Number(parsed.totalDeflected) || 0,
    };
  } catch {
    return { ...INITIAL_STATS };
  }
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}
