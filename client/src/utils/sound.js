const MUTE_KEY = "hanoi_sound_muted";

let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function getSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, String(Boolean(muted)));
  } catch {
    // ignore storage failures
  }
}

function playTone(freq, duration = 0.09, type = "sine", gainPeak = 0.12, delay = 0) {
  if (getSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playMoveSound() {
  playTone(440, 0.08, "triangle", 0.14);
  playTone(587.33, 0.09, "triangle", 0.1, 0.04);
}

export function playAiMoveSound() {
  playTone(523.25, 0.07, "sine", 0.11);
  playTone(659.25, 0.08, "sine", 0.09, 0.04);
}

export function playInvalidSound() {
  playTone(185, 0.12, "sawtooth", 0.09);
  playTone(145, 0.14, "sawtooth", 0.08, 0.07);
}

export function playClickSound() {
  playTone(620, 0.045, "sine", 0.07);
}

export function playCountdownSound() {
  playTone(740, 0.07, "sine", 0.08);
}

export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, index) => {
    playTone(freq, 0.22, "triangle", 0.14, index * 0.09);
  });
}
