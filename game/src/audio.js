// audio.js — WebAudio synth, no audio files. One event -> one voice map:
// ping sweeps down, discovery chimes two notes, thrust is filtered noise
// tied to the throttle, alarms warn, filing stamps with a click.
// Audio starts only after the first user gesture (browser autoplay rule).
export function newAudio() {
  return { ctx: null, muted: false, thrustNode: null, thrustGain: null };
}
export function ensureAudio(a) {
  if (a.ctx) return a.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    a.ctx = new AC();
  } catch (e) { a.ctx = null; }
  return a.ctx;
}
export function setMuted(a, muted) {
  a.muted = muted;
  if (a.thrustGain) a.thrustGain.gain.value = 0;
}
// One short tone: frequency sweep from f0 to f1 over `dur` seconds.
function tone(a, f0, f1, dur, type, vol, when) {
  if (!a.ctx || a.muted) return;
  const t0 = a.ctx.currentTime + (when || 0);
  const osc = a.ctx.createOscillator();
  const gain = a.ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(a.ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export function playPing(a) { tone(a, 880, 220, 0.5, 'sine', 0.14); }
export function playChime(a) {
  tone(a, 660, 660, 0.18, 'sine', 0.14, 0);
  tone(a, 990, 990, 0.3, 'sine', 0.12, 0.14);
}
export function playStamp(a) {
  tone(a, 1200, 900, 0.07, 'square', 0.08);
  tone(a, 500, 500, 0.1, 'sine', 0.1, 0.06);
}
export function playAlarm(a) {
  tone(a, 220, 180, 0.25, 'sawtooth', 0.1);
  tone(a, 220, 180, 0.25, 'sawtooth', 0.1, 0.3);
}
export function playUnlock(a) {
  tone(a, 523, 523, 0.15, 'sine', 0.12, 0);
  tone(a, 659, 659, 0.15, 'sine', 0.12, 0.12);
  tone(a, 784, 784, 0.3, 'sine', 0.12, 0.24);
}
export function playJump(a) { tone(a, 300, 900, 0.35, 'sine', 0.1); }
// Thrust loop: filtered noise whose gain follows the throttle.
// Started once, gain 0 when not thrusting.
export function setThrust(a, on) {
  if (!a.ctx || a.muted) { if (a.thrustGain) a.thrustGain.gain.value = 0; return; }
  if (!a.thrustNode) {
    const len = a.ctx.sampleRate * 1;
    const buf = a.ctx.createBuffer(1, len, a.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = a.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = a.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 400;
    const gain = a.ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter); filter.connect(gain); gain.connect(a.ctx.destination);
    src.start();
    a.thrustNode = src; a.thrustGain = gain;
  }
  a.thrustGain.gain.setTargetAtTime(on ? 0.06 : 0, a.ctx.currentTime, 0.05);
}
