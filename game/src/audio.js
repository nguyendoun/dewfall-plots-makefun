// Sounds and music, synthesised with WebAudio (no sound files): a soft plop for sowing, a
// trickle for watering, a bright pluck for picking, coins for selling, a low bump for a refusal, a
// lullaby at nightfall, and a slow pentatonic garden tune that loops while you work.

let ac = null;
let master = null;
let muted = false;
let musicTimer = 0;

function ensure() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = 0.5;
  master.connect(ac.destination);
  return ac;
}

function tone(freq, start, dur, type = 'sine', vol = 0.2, glide = 0) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glide), start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(master);
  o.start(start);
  o.stop(start + dur + 0.02);
}

function noise(start, dur, vol, cutoff) {
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = cutoff;
  f.Q.value = 1.2;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(start);
}

/** Plays the sound for an action's event kind. */
export function playFor(kind) {
  if (muted || !ensure()) return;
  if (ac.state === 'suspended') ac.resume();
  const now = ac.currentTime;
  if (kind === 'sow') {
    tone(180, now, 0.12, 'sine', 0.25, -90);
    noise(now, 0.08, 0.15, 900);
  } else if (kind === 'water') {
    noise(now, 0.35, 0.22, 2600);
    tone(900, now + 0.05, 0.08, 'sine', 0.05, 300);
  } else if (kind === 'harvest') {
    tone(660, now, 0.12, 'triangle', 0.18);
    tone(990, now + 0.07, 0.18, 'triangle', 0.14);
  } else if (kind === 'sell') {
    [1320, 1568, 1976].forEach((f, i) => tone(f, now + i * 0.06, 0.15, 'square', 0.05));
  } else if (kind === 'compost' || kind === 'clear') {
    noise(now, 0.15, 0.25, 500);
  } else if (kind === 'refill') {
    noise(now, 0.5, 0.2, 1400);
    tone(400, now, 0.4, 'sine', 0.06, 400);
  } else if (kind === 'buy') {
    tone(784, now, 0.1, 'triangle', 0.12);
  } else if (kind === 'refuse') {
    tone(150, now, 0.15, 'square', 0.06, -40);
  } else if (kind === 'night') {
    [523, 440, 392, 330, 262].forEach((f, i) => tone(f, now + i * 0.22, 0.5, 'sine', 0.12));
  } else if (kind === 'dawn') {
    [392, 494, 587, 784].forEach((f, i) => tone(f, now + i * 0.12, 0.35, 'triangle', 0.1));
  }
}

const TUNE = [0, 2, 4, 7, 4, 2, 9, 7, 4, 2, 0, -3, 0, 2, 4, 2];

/** Schedules the next bar of the garden tune; call every frame. */
export function tickMusic() {
  if (muted || !ac || ac.state !== 'running') return;
  const now = ac.currentTime;
  if (musicTimer > now + 0.5) return;
  if (musicTimer < now) musicTimer = now + 0.05;
  const base = 392;
  for (let i = 0; i < TUNE.length; i += 1) {
    const f = base * Math.pow(2, TUNE[i] / 12);
    tone(f, musicTimer + i * 0.42, 0.5, 'sine', 0.035);
    if (i % 4 === 0) tone(base / 2 * Math.pow(2, [0, -3, 5, 0][i / 4] / 12), musicTimer + i * 0.42, 1.4, 'triangle', 0.03);
  }
  musicTimer += TUNE.length * 0.42;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

/** The first click or key unlocks audio (browsers require a gesture). */
export function unlockAudio() {
  if (ensure() && ac.state === 'suspended') ac.resume();
}
