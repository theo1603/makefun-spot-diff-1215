// WebAudio sound, synthesized live: no audio files, no network. A soft two-note find chime that
// climbs with the combo, a low buzz for a wrong click, a shimmer for a hint, ticks under time
// pressure and a little harbour-bell fanfare when a scene is cleared. Everything is created on
// the first user gesture, as browsers require, and M mutes the lot.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', vol = 0.2, slideTo = null) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playClick() { tone(660, 0, 0.07, 'triangle', 0.12); }

// The find chime rises a step with each link of the combo chain, capped at an octave.
export function playFound(combo = 1) {
  const base = 523.25 * Math.pow(2, Math.min(combo - 1, 7) / 12);
  tone(base, 0, 0.22, 'sine', 0.24);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.2);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.12);
}

export function playWrong() {
  tone(196, 0, 0.24, 'sawtooth', 0.1, 147);
  tone(98, 0, 0.24, 'square', 0.05, 82);
}

export function playHint() {
  for (let i = 0; i < 5; i++) tone(880 * Math.pow(2, i / 6), i * 0.06, 0.24, 'sine', 0.1);
}

export function playTick() { tone(1180, 0, 0.05, 'square', 0.05); }

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((f, i) => {
    tone(f, i * 0.13, 0.42, 'triangle', 0.2);
    tone(f / 2, i * 0.13, 0.42, 'sine', 0.1);
  });
}

export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.16));
}
