// audio.js — every sound is synthesized here: no files, no network.
// Water, line, and fish each get a voice: plop, nibble ticks, the reel's
// ratchet, a splash when the catch lands, and a small chime for the card.

let ctx = null;
let muted = false;
let unlocked = false;

// Browsers refuse audio before a gesture; stay silent until the player acts.
export function unlockAudio() { unlocked = true; ensureContext(); }

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slideTo = null, delay = 0 } = {}) {
  if (muted || !unlocked) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.1, lowpass = 1200, delay = 0 } = {}) {
  if (muted || !unlocked) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.28, { gain: 0.05, lowpass: 2400 }); },
  plop() { tone(420, 0.16, { slideTo: 140, gain: 0.14 }); noiseBurst(0.12, { gain: 0.05, lowpass: 900 }); },
  nibble() { tone(880, 0.06, { type: 'triangle', gain: 0.05 }); },
  bite() { tone(1180, 0.1, { type: 'triangle', gain: 0.12 }); tone(1560, 0.14, { type: 'triangle', gain: 0.1, delay: 0.07 }); },
  strike() { noiseBurst(0.18, { gain: 0.09, lowpass: 3000 }); tone(300, 0.12, { slideTo: 620, gain: 0.08 }); },
  reelClick() { tone(1900, 0.03, { type: 'square', gain: 0.018 }); },
  surge() { tone(180, 0.3, { type: 'sawtooth', slideTo: 90, gain: 0.05 }); },
  splash() { noiseBurst(0.45, { gain: 0.16, lowpass: 1600 }); noiseBurst(0.3, { gain: 0.08, lowpass: 700, delay: 0.08 }); },
  catchChime(rare) {
    const notes = rare ? [784, 988, 1175, 1568] : [659, 880, 1047];
    notes.forEach((n, i) => tone(n, 0.34, { type: 'triangle', gain: 0.1, delay: i * 0.09 }));
  },
  coin() { tone(1568, 0.09, { type: 'square', gain: 0.05 }); tone(2093, 0.16, { type: 'square', gain: 0.05, delay: 0.06 }); },
  denied() { tone(220, 0.16, { type: 'triangle', slideTo: 160, gain: 0.08 }); },
  snap() { noiseBurst(0.08, { gain: 0.16, lowpass: 5000 }); tone(1400, 0.2, { slideTo: 300, gain: 0.07 }); },
  dayEnd() { [523, 659, 784].forEach((n, i) => tone(n, 0.5, { type: 'triangle', gain: 0.08, delay: i * 0.16 })); },
};
