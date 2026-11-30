// SALT & SOVEREIGN — audio.js
// One clear job: every sound, synthesized with WebAudio. No audio files,
// no network: oscillators and filtered noise, made on first user gesture.

let audioCtx = null;
let masterGain = null;

function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return true;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
    return true;
  } catch (e) {
    return false;
  }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!audioCtx || S.muted) return;
  const t0 = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol || 0.2, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowFreq) {
  if (!audioCtx || S.muted) return;
  const t0 = audioCtx.currentTime;
  const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq || 800;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(vol || 0.3, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(masterGain);
  src.start(t0);
}

// A broadside boom: low thump plus a noise crack.
function soundCannon() {
  tone(70, 0.5, 'sine', 0.5, 30);
  noiseBurst(0.35, 0.4, 500);
}

// A cannonball splash: soft noise with a rising blip.
function soundSplash() {
  noiseBurst(0.25, 0.18, 1200);
  tone(320, 0.18, 'sine', 0.08, 520);
}

// Gold clink when a crate or a chest is collected.
function soundCoin() {
  tone(880, 0.12, 'triangle', 0.18);
  setTimeout(() => tone(1320, 0.18, 'triangle', 0.18), 70);
}

// A hull hit: dull wooden knock.
function soundHit() {
  tone(140, 0.25, 'square', 0.2, 70);
  noiseBurst(0.15, 0.25, 400);
}

// A shovel scrape while digging.
function soundDig() {
  noiseBurst(0.12, 0.12, 2000);
}

// A short fanfare arpeggio for the win screen.
function soundFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.2), i * 110));
}

// A low creak as the ship heels in the wind.
function soundCreak() {
  tone(90, 0.4, 'sawtooth', 0.04, 60);
}
