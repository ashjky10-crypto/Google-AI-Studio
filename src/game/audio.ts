class TacticalAudio {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('deaddrop_muted_v1');
      if (saved === 'true') this.muted = true;
    } catch {
      // Ignore storage errors
    }
  }

  public isMuted() {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    try {
      localStorage.setItem('deaddrop_muted_v1', String(muted));
    } catch {
      // Ignore
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public selectCard() {
    this.playTone(520, 680, 0.07, 'sine', 0.05);
  }

  public passCard() {
    this.playTone(420, 210, 0.14, 'triangle', 0.07);
    this.playTone(280, 440, 0.1, 'sine', 0.04, 0.07);
  }

  public confirmMatch() {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 659.25, 0.14, 'triangle', 0.08, 0.06);
    this.playTone(783.99, 1046.5, 0.24, 'sine', 0.07, 0.12);
  }

  public scanPulse() {
    this.playTone(360, 1120, 0.18, 'sine', 0.06, 0);
    this.playTone(880, 1320, 0.12, 'sine', 0.04, 0.09);
  }

  public deflectArm() {
    this.playTone(220, 440, 0.16, 'sawtooth', 0.045, 0);
    this.playTone(440, 660, 0.22, 'triangle', 0.05, 0.06);
  }

  public deflectBounce() {
    this.playTone(680, 280, 0.12, 'square', 0.05, 0);
    this.playTone(420, 920, 0.22, 'triangle', 0.06, 0.07);
  }

  public diveAlert() {
    this.playTone(240, 180, 0.16, 'sawtooth', 0.05, 0);
    this.playTone(240, 180, 0.16, 'sawtooth', 0.05, 0.18);
  }

  public mistake() {
    this.playTone(185, 110, 0.22, 'sawtooth', 0.06, 0);
  }

  public timerTick() {
    this.playTone(880, 740, 0.045, 'sine', 0.025);
  }

  public victory() {
    this.playTone(523.25, 523.25, 0.16, 'triangle', 0.08, 0);
    this.playTone(659.25, 659.25, 0.16, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 783.99, 0.18, 'triangle', 0.08, 0.18);
    this.playTone(1046.5, 1046.5, 0.36, 'sine', 0.09, 0.27);
  }
}

export const audio = new TacticalAudio();
