// audio.js — every sound is synthesized in the browser: the pencil circle, the
// ledger stamp, the page Marta burns, the wrong-circle scratch. No audio files.

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the hunt */ }
}
function noise(dur, gain = 0.12, delay = 0, freq = 1800) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(a.destination);
    src.start(t);
  } catch { /* as above */ }
}

export const sfx = {
  circle() { noise(0.16, 0.1, 0, 2400); tone(880, 0.14, 'triangle', 0.14); tone(1320, 0.2, 'triangle', 0.12, null, 0.07); },
  stamp() { noise(0.09, 0.22, 0, 420); tone(140, 0.16, 'sine', 0.24, 70); },
  burn() { noise(0.4, 0.07, 0, 900); },
  wrong() { tone(220, 0.2, 'sawtooth', 0.08, 150); noise(0.12, 0.1, 0, 700); },
  hint() { tone(1046, 0.16, 'sine', 0.12); tone(1568, 0.24, 'sine', 0.1, null, 0.1); },
  tick() { tone(1200, 0.05, 'square', 0.05); },
  caseWon() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, null, i * 0.11)); },
  caseLost() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, null, i * 0.14)); },
};
