// Tiny synthesized sound kit: every note is an oscillator, so the game
// ships no audio files and never touches the network.
let ctx = null;
let muted = false;

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// A bright two-note chime, rising a little with the player's streak.
export function foundChime(streak) {
  const base = 660 + Math.min(streak, 6) * 45;
  tone(base, 0, 0.22, "sine", 0.16);
  tone(base * 1.5, 0.09, 0.3, "sine", 0.14);
  tone(base * 2, 0.18, 0.34, "triangle", 0.07);
}

export function wrongBuzz() {
  tone(150, 0, 0.2, "sawtooth", 0.06);
  tone(112, 0.05, 0.24, "sawtooth", 0.05);
}

export function hintPing() {
  tone(1180, 0, 0.16, "sine", 0.1);
  tone(1560, 0.13, 0.22, "sine", 0.08);
}

export function winFanfare() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => {
    tone(f, i * 0.13, 0.34, "triangle", 0.13);
    tone(f / 2, i * 0.13, 0.34, "sine", 0.06);
  });
}

export function clickTick() { tone(880, 0, 0.07, "triangle", 0.05); }
