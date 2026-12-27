import { useCallback, useEffect, useRef, useState } from 'react';
import { CardFan } from './components/CardFan';
import { DumpsterDivePanel } from './components/DumpsterDivePanel';
import { GameOverlay } from './components/GameOverlay';
import { NeighborPanel } from './components/NeighborPanel';
import { PowerUpModule } from './components/PowerUpModule';
import { TargetColorPanel } from './components/TargetColorPanel';
import { TopTimerBar } from './components/TopTimerBar';
import { audio } from './game/audio';
import {
  AVATAR_PHANTOM_URL,
  AVATAR_VORTEX_URL,
  COLOR_THEMES,
  MAX_STRIKES,
  ROUND_DURATION_SECONDS,
  TABLE_BG_URL,
  TARGET_PROGRESS_GOAL,
  TARGET_SEQUENCE,
} from './game/constants';
import {
  createInitialHand,
  createInitialRingNodes,
  createRandomHand,
  drawIncomingCard,
  loadStats,
  saveStats,
} from './game/engine';
import {
  CardColor,
  GameState,
  GameStats,
  PowerUpState,
  RingNode,
  TacticalCard,
} from './game/types';

function createInitialPowerUps(): PowerUpState {
  return {
    scan: {
      status: 'ACTIVE',
      charges: 3,
      cooldownSeconds: 0,
    },
    deflect: {
      status: 'READY',
      charges: 2,
      cooldownSeconds: 0,
      armed: false,
    },
  };
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('PLAYING');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => audio.isMuted());
  const [stats, setStats] = useState<GameStats>(() => loadStats());

  const [sector, setSector] = useState(1);
  const [targetColor, setTargetColor] = useState<CardColor>('RED');
  const [progress, setProgress] = useState(2); // Mirrors reference initial state (2 / 5)
  const [score, setScore] = useState(200);
  const [strikes, setStrikes] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_DURATION_SECONDS);
  const [diveCount, setDiveCount] = useState(1);
  const [isDiving, setIsDiving] = useState(false);

  const [hand, setHand] = useState<TacticalCard[]>(() => createInitialHand());
  const [selectedIndex, setSelectedIndex] = useState(2); // Center matching RED card
  const [incomingCard, setIncomingCard] = useState<TacticalCard>(() =>
    drawIncomingCard('RED', 1)
  );
  const [ringNodes, setRingNodes] = useState<RingNode[]>(() => createInitialRingNodes());
  const [powerUps, setPowerUps] = useState<PowerUpState>(() => createInitialPowerUps());

  const [animatingOutIndex, setAnimatingOutIndex] = useState<number | null>(null);
  const [animatingInIndex, setAnimatingInIndex] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ text: string; tone: 'info' | 'good' | 'warn' | 'bad' } | null>(null);

  const bannerTimerRef = useRef<number | null>(null);
  const diveTimerRef = useRef<number | null>(null);
  const swapBusyRef = useRef(false);

  const showBanner = useCallback(
    (text: string, tone: 'info' | 'good' | 'warn' | 'bad' = 'info') => {
      setBanner({ text, tone });
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = window.setTimeout(() => setBanner(null), 2600);
    },
    []
  );

  const updateStats = useCallback((updater: (prev: GameStats) => GameStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  }, []);

  const executeDumpsterDive = useCallback(
    (manual = false) => {
      if (gameState !== 'PLAYING') return;
      setIsDiving(true);
      setDiveCount((c) => c + 1);
      setSecondsLeft(ROUND_DURATION_SECONDS);

      // Update AI ring nodes dynamically
      setRingNodes((prev) =>
        prev.map((node, i) => ({
          ...node,
          status:
            node.role === 'alert'
              ? 'ALERT'
              : (i + diveCount) % 2 === 0
                ? 'SWAPPING'
                : 'LINKED',
          matchesHeld:
            node.role === 'alert' ? 0 : Math.max(0, Math.min(4, node.matchesHeld + (Math.random() < 0.5 ? 1 : -1))),
        }))
      );

      if (powerUps.deflect.armed) {
        audio.deflectBounce();
        showBanner('DEFLECT triggered · forced swap bounced to @PHANTOM_07', 'info');
        setScore((s) => s + 75);
        updateStats((st) => ({
          ...st,
          totalDeflected: st.totalDeflected + 1,
          bestScore: Math.max(st.bestScore, score + 75),
        }));
        setPowerUps((p) => ({
          ...p,
          deflect: {
            ...p.deflect,
            armed: false,
            status: 'COOLDOWN',
            cooldownSeconds: 10,
          },
        }));
      } else {
        audio.diveAlert();
        // Forced swap replaces one random non-selected (or selected if manual) card
        const targetIdx = manual
          ? Math.floor(Math.random() * 5)
          : hand.findIndex((c) => c.color !== targetColor) >= 0
            ? hand.findIndex((c) => c.color !== targetColor)
            : selectedIndex;

        const fresh = drawIncomingCard(targetColor, sector);
        setAnimatingInIndex(targetIdx);
        setHand((prev) => {
          const next = [...prev];
          next[targetIdx] = fresh;
          return next;
        });
        setIncomingCard(drawIncomingCard(targetColor, sector));
        showBanner(
          manual
            ? 'Dumpster Dive triggered · slot rotated from discard pile'
            : 'Dumpster Dive swap completed · hand cycled',
          'warn'
        );
        window.setTimeout(() => setAnimatingInIndex(null), 320);
      }

      if (diveTimerRef.current) window.clearTimeout(diveTimerRef.current);
      diveTimerRef.current = window.setTimeout(() => setIsDiving(false), 1800);
    },
    [diveCount, gameState, hand, powerUps.deflect.armed, score, sector, selectedIndex, showBanner, targetColor, updateStats]
  );

  // Main countdown loop (ticks cleanly every second while PLAYING and rules closed)
  useEffect(() => {
    if (gameState !== 'PLAYING' || rulesOpen) return;

    const interval = window.setInterval(() => {
      // Recharge power-up cooldowns
      setPowerUps((prev) => {
        let changed = false;
        const nextScan = { ...prev.scan };
        const nextDeflect = { ...prev.deflect };

        if (nextScan.status === 'COOLDOWN' && nextScan.cooldownSeconds > 0) {
          nextScan.cooldownSeconds -= 1;
          changed = true;
          if (nextScan.cooldownSeconds <= 0) {
            nextScan.status = 'READY';
          }
        }
        if (nextDeflect.status === 'COOLDOWN' && nextDeflect.cooldownSeconds > 0) {
          nextDeflect.cooldownSeconds -= 1;
          changed = true;
          if (nextDeflect.cooldownSeconds <= 0) {
            nextDeflect.status = 'READY';
          }
        }
        return changed ? { scan: nextScan, deflect: nextDeflect } : prev;
      });

      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => executeDumpsterDive(false), 0);
          return ROUND_DURATION_SECONDS;
        }
        if (prev <= 6) {
          audio.timerTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [executeDumpsterDive, gameState, rulesOpen]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      if (diveTimerRef.current) window.clearTimeout(diveTimerRef.current);
    };
  }, []);

  const handleSelectCard = useCallback((idx: number) => {
    setSelectedIndex(idx);
    audio.selectCard();
  }, []);

  const handlePassCard = useCallback(
    (idx: number) => {
      if (gameState !== 'PLAYING' || swapBusyRef.current) return;
      const card = hand[idx];
      if (!card) return;
      swapBusyRef.current = true;
      audio.passCard();
      setAnimatingOutIndex(idx);

      const pulled = incomingCard;
      const nextIncoming = drawIncomingCard(targetColor, sector);
      const passedMatchPenalty = card.color === targetColor && !card.isDecoy;

      window.setTimeout(() => {
        setHand((prev) => {
          const next = [...prev];
          next[idx] = pulled;
          return next;
        });
        setIncomingCard(nextIncoming);
        setAnimatingOutIndex(null);
        setAnimatingInIndex(idx);
        setSelectedIndex(idx);
        swapBusyRef.current = false;

        if (card.isDecoy) {
          setScore((s) => s + 120);
          showBanner('Decoy card cleared to @PHANTOM_07 (+120)', 'good');
        } else if (passedMatchPenalty) {
          showBanner(`Passed a ${COLOR_THEMES[targetColor].label} match to @PHANTOM_07`, 'warn');
        } else {
          setScore((s) => s + 25);
          showBanner(`Passed ${card.color} to @PHANTOM_07 · pulled from @VORTEX_404`, 'info');
        }

        updateStats((st) => ({
          ...st,
          totalPassed: st.totalPassed + 1,
          bestScore: Math.max(st.bestScore, score + (card.isDecoy ? 120 : passedMatchPenalty ? 0 : 25)),
        }));

        window.setTimeout(() => setAnimatingInIndex(null), 300);
      }, 240);
    },
    [gameState, hand, incomingCard, score, sector, showBanner, targetColor, updateStats]
  );

  const handleConfirmCard = useCallback(
    (idx: number) => {
      if (gameState !== 'PLAYING' || swapBusyRef.current) return;
      const card = hand[idx];
      if (!card) return;

      if (card.color !== targetColor) {
        audio.mistake();
        showBanner(`Needs ${COLOR_THEMES[targetColor].label} · pass non-matching cards out`, 'warn');
        return;
      }

      if (card.isDecoy) {
        audio.mistake();
        const nextStrikes = strikes + 1;
        setStrikes(nextStrikes);
        showBanner(
          `Decoy trap confirmed! Strike ${nextStrikes}/${MAX_STRIKES}`,
          'bad'
        );
        // Replace trap card cleanly
        setHand((prev) => {
          const next = [...prev];
          next[idx] = drawIncomingCard(targetColor, sector);
          return next;
        });
        if (nextStrikes >= MAX_STRIKES) {
          updateStats((st) => ({
            ...st,
            winStreak: 0,
            bestScore: Math.max(st.bestScore, score),
          }));
          setGameState('GAME_OVER');
        }
        return;
      }

      // Valid match confirmed!
      const nextProgress = progress + 1;
      const bonus = powerUps.scan.status === 'ACTIVE' ? 150 : 120;
      const nextScore = score + bonus;
      setProgress(nextProgress);
      setScore(nextScore);
      setSecondsLeft((s) => Math.min(ROUND_DURATION_SECONDS, s + 4));

      // Recharge Deflect faster on match
      setPowerUps((p) => {
        if (p.deflect.status !== 'COOLDOWN') return p;
        const reduced = Math.max(0, p.deflect.cooldownSeconds - 4);
        return {
          ...p,
          deflect: {
            ...p.deflect,
            cooldownSeconds: reduced,
            status: reduced === 0 ? 'READY' : 'COOLDOWN',
          },
        };
      });

      // Replace confirmed card with incoming
      setAnimatingInIndex(idx);
      setHand((prev) => {
        const next = [...prev];
        next[idx] = incomingCard;
        return next;
      });
      setIncomingCard(drawIncomingCard(targetColor, sector));
      window.setTimeout(() => setAnimatingInIndex(null), 300);

      if (nextProgress >= TARGET_PROGRESS_GOAL) {
        audio.victory();
        updateStats((st) => ({
          ...st,
          totalConfirmed: st.totalConfirmed + 1,
          tasksCompleted: st.tasksCompleted + 1,
          winStreak: st.winStreak + 1,
          bestScore: Math.max(st.bestScore, nextScore + 250),
        }));
        setScore(nextScore + 250);
        setGameState('ROUND_SUMMARY');
      } else {
        audio.confirmMatch();
        updateStats((st) => ({
          ...st,
          totalConfirmed: st.totalConfirmed + 1,
          bestScore: Math.max(st.bestScore, nextScore),
        }));
        showBanner(`Target ${nextProgress}/${TARGET_PROGRESS_GOAL} confirmed (+${bonus})`, 'good');
      }
    },
    [
      gameState,
      hand,
      incomingCard,
      powerUps.scan.status,
      progress,
      score,
      sector,
      showBanner,
      strikes,
      targetColor,
      updateStats,
    ]
  );

  const handleToggleScan = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    setPowerUps((prev) => {
      if (prev.scan.status === 'ACTIVE') {
        audio.selectCard();
        showBanner('Scan set to standby', 'info');
        return {
          ...prev,
          scan: { ...prev.scan, status: 'READY' },
        };
      }
      if (prev.scan.status === 'READY') {
        audio.scanPulse();
        showBanner('Scan active · incoming preview & decoy traps revealed', 'info');
        return {
          ...prev,
          scan: { ...prev.scan, status: 'ACTIVE' },
        };
      }
      return prev;
    });
  }, [gameState, showBanner]);

  const handleToggleDeflect = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    setPowerUps((prev) => {
      if (prev.deflect.status === 'COOLDOWN') {
        showBanner(`Deflect recharging (${prev.deflect.cooldownSeconds}s)`, 'warn');
        return prev;
      }
      const nextArmed = !prev.deflect.armed;
      if (nextArmed) {
        audio.deflectArm();
        showBanner('Deflect armed · next Dumpster Dive swap will bounce', 'info');
      } else {
        audio.selectCard();
      }
      return {
        ...prev,
        deflect: { ...prev.deflect, armed: nextArmed },
      };
    });
  }, [gameState, showBanner]);

  const handleNextSector = useCallback(() => {
    const nextSector = sector + 1;
    const nextColor = TARGET_SEQUENCE[(nextSector - 1) % TARGET_SEQUENCE.length];
    setSector(nextSector);
    setTargetColor(nextColor);
    setProgress(0);
    setStrikes(0);
    setSecondsLeft(ROUND_DURATION_SECONDS);
    setHand(createRandomHand(nextColor));
    setSelectedIndex(2);
    setIncomingCard(drawIncomingCard(nextColor, nextSector));
    setPowerUps(createInitialPowerUps());
    setGameState('PLAYING');
    showBanner(`Sector ${nextSector} · Target Color: ${COLOR_THEMES[nextColor].label}`, 'info');
  }, [sector, showBanner]);

  const handleRestart = useCallback(() => {
    setSector(1);
    setTargetColor('RED');
    setProgress(0);
    setScore(0);
    setStrikes(0);
    setDiveCount(1);
    setIsDiving(false);
    setSecondsLeft(ROUND_DURATION_SECONDS);
    setHand(createInitialHand());
    setSelectedIndex(2);
    setIncomingCard(drawIncomingCard('RED', 1));
    setRingNodes(createInitialRingNodes());
    setPowerUps(createInitialPowerUps());
    setRulesOpen(false);
    setGameState('PLAYING');
    showBanner('New match started · confirm 5 RED target cards', 'info');
  }, [showBanner]);

  const handleTogglePause = useCallback(() => {
    if (rulesOpen) {
      setRulesOpen(false);
      return;
    }
    setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
  }, [rulesOpen]);

  const handleToggleMute = useCallback(() => {
    setIsMuted(audio.toggleMute());
  }, []);

  // Keyboard bindings for snappy card play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();

      if (key === 'escape') {
        if (rulesOpen) setRulesOpen(false);
        else handleTogglePause();
        return;
      }

      if (gameState !== 'PLAYING' || rulesOpen) return;

      if (key >= '1' && key <= '5') {
        handleSelectCard(Number(key) - 1);
      } else if (key === 'arrowleft') {
        e.preventDefault();
        handlePassCard(selectedIndex);
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        const card = hand[selectedIndex];
        if (card && card.color === targetColor && !card.isDecoy) {
          handleConfirmCard(selectedIndex);
        } else {
          handlePassCard(selectedIndex);
        }
      } else if (key === 'q') {
        handleToggleScan();
      } else if (key === 'e') {
        handleToggleDeflect();
      } else if (key === 'p') {
        handleTogglePause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    hand,
    handleConfirmCard,
    handlePassCard,
    handleSelectCard,
    handleToggleDeflect,
    handleTogglePause,
    handleToggleScan,
    rulesOpen,
    selectedIndex,
    targetColor,
  ]);

  const activeCard = hand[selectedIndex];
  const selectedIsMatch = Boolean(activeCard && activeCard.color === targetColor && !activeCard.isDecoy);
  const targetTheme = COLOR_THEMES[targetColor];

  return (
    <div
      className="tactical-canvas relative min-h-screen lg:h-screen w-full overflow-x-hidden lg:overflow-hidden flex flex-col justify-between text-zinc-100"
      style={
        {
          '--ambient-glow': targetTheme.glowSoft,
        } as React.CSSProperties
      }
    >
      {/* Generated woven carbon-kevlar table texture layered subtly beneath HUD */}
      <img
        src={TABLE_BG_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55 mix-blend-lighten"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
      {/* Deep edge vignette matching screenshot atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 58%, transparent 25%, rgba(6,7,10,0.72) 100%)',
        }}
      />

      {/* Top Hairline & Capsule Timer */}
      <TopTimerBar
        secondsLeft={secondsLeft}
        totalSeconds={ROUND_DURATION_SECONDS}
        isPaused={gameState === 'PAUSED' || rulesOpen}
        isMuted={isMuted}
        score={score}
        sector={sector}
        strikes={strikes}
        maxStrikes={MAX_STRIKES}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onOpenRules={() => setRulesOpen(true)}
        onReset={handleRestart}
      />

      {/* Transient Event Toast (tucked unobtrusively beneath top timer) */}
      <div className="relative z-30 h-6 flex items-center justify-center pointer-events-none px-4">
        {banner && (
          <div
            role="status"
            aria-live="polite"
            className={`font-mono text-[11px] tracking-[0.06em] uppercase px-3 py-0.5 rounded border backdrop-blur-sm transition-opacity ${
              banner.tone === 'good'
                ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                : banner.tone === 'bad'
                  ? 'bg-rose-950/85 border-rose-400/60 text-rose-200'
                  : banner.tone === 'warn'
                    ? 'bg-amber-950/80 border-amber-400/50 text-amber-200'
                    : 'bg-zinc-900/80 border-white/20 text-zinc-200'
            }`}
          >
            {banner.text}
          </div>
        )}
      </div>

      {/* Main Tactical Table Layout */}
      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pb-5 flex flex-col justify-between gap-4">
        {/* Upper 3-Zone HUD Row: Dumpster Dive | Power-Up Module | Target Color */}
        <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr_305px] xl:grid-cols-[335px_1fr_325px] items-start gap-5 lg:gap-6 pt-1">
          <div className="flex justify-center lg:justify-start">
            <DumpsterDivePanel
              nodes={ringNodes}
              isDiving={isDiving}
              diveCount={diveCount}
              lastEventText={banner?.text ?? 'Cards swapping // discard pile'}
              onTriggerDive={() => executeDumpsterDive(true)}
            />
          </div>

          <div className="flex flex-col items-center justify-start lg:pt-2 order-first lg:order-none">
            <PowerUpModule
              powerUps={powerUps}
              onToggleScan={handleToggleScan}
              onToggleDeflect={handleToggleDeflect}
            />
          </div>

          <div className="flex justify-center lg:justify-end">
            <TargetColorPanel
              targetColor={targetColor}
              progress={progress}
              selectedIsMatch={selectedIsMatch}
              onConfirmSelected={() => handleConfirmCard(selectedIndex)}
            />
          </div>
        </div>

        {/* Center Hero Fanned Cards + Bottom Stepped Gold Neighbor Panels */}
        <div className="relative flex flex-col lg:block items-center justify-end mt-auto pt-2">
          {/* Center Hand Fan (positioned slightly overlapping bottom zone on desktop like screenshot) */}
          <div className="relative z-20 lg:-mt-44 xl:-mt-48 flex justify-center w-full pointer-events-none">
            <div className="pointer-events-auto">
              <CardFan
                cards={hand}
                selectedIndex={selectedIndex}
                targetColor={targetColor}
                scanActive={powerUps.scan.status === 'ACTIVE'}
                deflectArmed={powerUps.deflect.armed}
                animatingOutIndex={animatingOutIndex}
                animatingInIndex={animatingInIndex}
                onSelectCard={handleSelectCard}
                onConfirmCard={handleConfirmCard}
                onPassCard={handlePassCard}
              />
            </div>
          </div>

          {/* Bottom Corner Neighbor Link Panels */}
          <div className="relative z-30 w-full flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 mt-4 lg:-mt-[118px] pb-1">
            <NeighborPanel
              direction="out"
              title="Neighbor: Out (Pass Target)"
              handle="@PHANTOM_07"
              subtitle="Pass target // linked"
              avatarUrl={AVATAR_PHANTOM_URL}
              canAct={gameState === 'PLAYING'}
              hintLabel="Pass"
              onAction={() => handlePassCard(selectedIndex)}
            />

            <NeighborPanel
              direction="in"
              title="Neighbor: In (Preview)"
              handle="@VORTEX_404"
              subtitle={
                powerUps.scan.status === 'ACTIVE'
                  ? `Scanned // ${incomingCard.isDecoy ? 'Decoy Trap' : incomingCard.color}`
                  : 'Incoming feed // ready'
              }
              avatarUrl={AVATAR_VORTEX_URL}
              incomingCard={incomingCard}
              scanActive={powerUps.scan.status === 'ACTIVE'}
              canAct={gameState === 'PLAYING'}
              hintLabel="Pull"
              onAction={() => handlePassCard(selectedIndex)}
            />
          </div>
        </div>
      </main>

      {/* Subtle Bottom Hairline Frame Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block fixed bottom-0 left-7 right-7 h-px bg-gradient-to-r from-amber-300/20 via-white/10 to-amber-300/20"
      />

      {/* Modal Overlays (Paused / Rules / Round Summary / Game Over) */}
      <GameOverlay
        mode={rulesOpen ? 'RULES' : gameState}
        targetColor={targetColor}
        score={score}
        sector={sector}
        stats={stats}
        onResume={() => setGameState('PLAYING')}
        onNextSector={handleNextSector}
        onRestart={handleRestart}
        onCloseRules={() => setRulesOpen(false)}
      />
    </div>
  );
}
