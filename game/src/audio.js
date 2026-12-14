// Tiny synthesized sound: no audio files, everything is oscillators.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'triangle', vol = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  select: () => tone(660, 0.07, 'sine', 0.07),
  move: () => { tone(220, 0.09, 'triangle', 0.06, 80); tone(330, 0.09, 'triangle', 0.05, 60, 0.08); },
  hit: () => { tone(160, 0.16, 'sawtooth', 0.14, -90); tone(90, 0.2, 'square', 0.08, -40, 0.02); },
  crit: () => { tone(880, 0.12, 'sawtooth', 0.12, 500); tone(140, 0.25, 'sawtooth', 0.16, -80, 0.05); },
  miss: () => tone(500, 0.14, 'sine', 0.06, -320),
  heal: () => { tone(523, 0.16, 'sine', 0.09); tone(659, 0.16, 'sine', 0.09, 0, 0.1); tone(784, 0.24, 'sine', 0.09, 0, 0.2); },
  death: () => tone(300, 0.45, 'triangle', 0.13, -230),
  turn: () => tone(440, 0.1, 'sine', 0.06),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, 0, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, 0, i * 0.16)),
};
