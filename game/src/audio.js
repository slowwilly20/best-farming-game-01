// Bunyi-bunyi kecil dari WebAudio, tanpa file suara: cangkul, tanam, siram,
// panen, koin, dan tidur. Satu file, satu tugas: semua suara game.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) { /* tanpa suara di lingkungan yang tidak mendukung audio */ }
}

export function tillSound() { tone(120, 0.12, 'triangle', 0.12); tone(70, 0.15, 'sine', 0.1, 0.03); }
export function plantSound() { tone(520, 0.09, 'sine', 0.07); tone(660, 0.1, 'sine', 0.06, 0.07); }
export function waterSound() { tone(900, 0.08, 'sine', 0.05); tone(700, 0.1, 'sine', 0.05, 0.08); tone(500, 0.12, 'sine', 0.05, 0.16); }
export function harvestSound() { tone(880, 0.08, 'triangle', 0.08); tone(1174, 0.12, 'triangle', 0.08, 0.07); }
export function coinSound() { tone(1318, 0.07, 'square', 0.04); tone(1760, 0.14, 'square', 0.04, 0.07); }
export function sleepSound() { tone(392, 0.2, 'sine', 0.06); tone(330, 0.2, 'sine', 0.06, 0.18); tone(262, 0.35, 'sine', 0.06, 0.36); }
export function errorSound() { tone(160, 0.15, 'sawtooth', 0.05); }
