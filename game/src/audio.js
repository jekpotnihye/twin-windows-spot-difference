// Synthesised sound for The Twin Windows — WebAudio only, no audio files.
// A soft two-note chime when a difference is found, a low thud for a
// mistake, a gentle arpeggio when a level is complete. The context is
// created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, duration, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFound() {
  tone(880, 0, 0.35, 'sine', 0.14);
  tone(1318.5, 0.09, 0.45, 'sine', 0.12);
}

export function playMistake() {
  tone(140, 0, 0.28, 'triangle', 0.22);
  tone(98, 0.02, 0.34, 'sine', 0.2);
}

export function playHint() {
  tone(1568, 0, 0.3, 'sine', 0.08);
  tone(2093, 0.12, 0.4, 'sine', 0.06);
}

export function playComplete() {
  for (const [i, freq] of [523.25, 659.25, 783.99, 1046.5].entries()) {
    tone(freq, i * 0.13, 0.55, 'sine', 0.13);
  }
}

export function playClick() {
  tone(660, 0, 0.08, 'sine', 0.06);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
