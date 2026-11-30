// Web Audio API synthesized cute laboratory sound effects (100% offline, zero external audio assets)

let audioCtx: AudioContext | null = null;
let isMuted = false;

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
  try {
    localStorage.setItem('chemteal_sound_muted', muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function getSoundMuted(): boolean {
  try {
    const val = localStorage.getItem('chemteal_sound_muted');
    if (val !== null) {
      isMuted = val === '1';
    }
  } catch {
    // ignore
  }
  return isMuted;
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || isMuted) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  gainPeak = 0.14
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Cute bubbling + sparkling ascending chime played on opening the lab */
export function playOpeningChime() {
  // Cute liquid bubbles rising
  playTone(320, 520, 0.11, 0.0, 'sine', 0.11);
  playTone(420, 680, 0.11, 0.09, 'sine', 0.12);
  playTone(540, 880, 0.12, 0.18, 'sine', 0.12);
  // Sparkling major chord arpeggio
  playTone(523.25, 523.25, 0.22, 0.28, 'triangle', 0.13); // C5
  playTone(659.25, 659.25, 0.22, 0.37, 'triangle', 0.13); // E5
  playTone(783.99, 783.99, 0.24, 0.46, 'triangle', 0.14); // G5
  playTone(1046.5, 1046.5, 0.36, 0.55, 'sine', 0.16); // C6
}

/** Soft droplet pop for UI button taps & avatar selection */
export function playClickPop() {
  playTone(480, 740, 0.07, 0, 'sine', 0.09);
}

/** Happy crystal reaction chime on correct answer */
export function playSuccessChime() {
  playTone(587.33, 587.33, 0.14, 0.0, 'triangle', 0.13); // D5
  playTone(739.99, 739.99, 0.16, 0.08, 'triangle', 0.13); // F#5
  playTone(880.0, 880.0, 0.26, 0.16, 'sine', 0.15); // A5
}

/** Gentle warm thud when losing a heart */
export function playErrorThud() {
  playTone(240, 150, 0.22, 0.0, 'triangle', 0.12);
  playTone(180, 120, 0.24, 0.1, 'sine', 0.10);
}

/** Bright fanfare when unlocking a new level or earning a collection card */
export function playLevelUnlock() {
  playTone(523.25, 523.25, 0.14, 0.0, 'triangle', 0.13);
  playTone(659.25, 659.25, 0.14, 0.09, 'triangle', 0.13);
  playTone(783.99, 783.99, 0.16, 0.18, 'triangle', 0.14);
  playTone(1046.5, 1046.5, 0.38, 0.27, 'sine', 0.17);
  playTone(1318.5, 1318.5, 0.32, 0.36, 'sine', 0.11);
}

/** Gentle bell ding when activating a hint or booster */
export function playHintSpark() {
  playTone(880, 1174.66, 0.18, 0.0, 'sine', 0.11);
  playTone(1174.66, 1318.51, 0.22, 0.1, 'triangle', 0.09);
}
