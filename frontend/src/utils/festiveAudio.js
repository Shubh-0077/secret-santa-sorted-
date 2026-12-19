let audioCtx = null;
let isEnabled = false;
let loopTimer = null;

function getContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playBellTone(freq, startOffset = 0, duration = 0.7, volume = 0.06) {
  if (!isEnabled) return;
  const ctx = getContext();
  const now = ctx.currentTime + startOffset;

  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration + 0.05);
  overtone.stop(now + duration + 0.05);
}

const MELODY = [
  { f: 523.25, t: 0.0 },
  { f: 659.25, t: 0.45 },
  { f: 783.99, t: 0.9 },
  { f: 987.77, t: 1.35 },
  { f: 880.0, t: 1.85 },
  { f: 783.99, t: 2.35 },
  { f: 659.25, t: 2.85 },
  { f: 587.33, t: 3.35 },
  { f: 659.25, t: 3.9 },
  { f: 783.99, t: 4.35 },
  { f: 1046.5, t: 4.85 },
  { f: 783.99, t: 5.5 },
];

function scheduleLoop() {
  if (!isEnabled) return;
  MELODY.forEach((note) => playBellTone(note.f, note.t, 1.05, 0.03));
  loopTimer = window.setTimeout(scheduleLoop, 6800);
}

export function setAudioEnabled(nextState) {
  isEnabled = nextState;
  if (isEnabled) {
    getContext();
    playChimeClick();
    scheduleLoop();
  } else if (loopTimer) {
    clearTimeout(loopTimer);
    loopTimer = null;
  }
}

export function playChimeClick() {
  playBellTone(783.99, 0, 0.3, 0.045);
  playBellTone(1046.5, 0.06, 0.35, 0.035);
}

export function playUnwrapFanfare() {
  if (!isEnabled) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
    playBellTone(freq, i * 0.09, 0.9, 0.075);
  });
}