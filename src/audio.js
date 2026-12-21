// Synthesized sound effects with WebAudio.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function beep(freq, duration, type = 'square') {
  const c = ctx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.1, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.start();
  osc.stop(c.currentTime + duration);
}

export const Sounds = {
  train() {
    beep(440, 0.1);
    setTimeout(() => beep(660, 0.1), 100);
  },
  hit() {
    beep(150, 0.08, 'sawtooth');
  },
  death() {
    beep(200, 0.3, 'sawtooth');
  },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => beep(f, 0.2), i * 150)
    );
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) =>
      setTimeout(() => beep(f, 0.3), i * 200)
    );
  },
  coin() {
    beep(988, 0.08);
    setTimeout(() => beep(1319, 0.15), 80);
  },
  wrong() {
    beep(160, 0.25, 'sawtooth');
  },
};
