// Small synthesised cockpit tones: WebAudio only, initialised by the first player gesture.
export function createSound() {
  let audio;
  let muted = false;
  function wake() {
    if (!audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) audio = new Audio();
    }
    if (audio?.state === 'suspended') audio.resume().catch(() => {});
  }
  function tone(frequency, duration, offset = 0, type = 'sine') {
    if (!audio || muted) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + offset;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * .72, start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(.055, start + .01);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .01);
  }
  return {
    wake,
    toggle() { muted = !muted; return muted; },
    play(kind) {
      if (kind === 'scan') { tone(720, .30); tone(1080, .14, .10); }
      else if (kind === 'relic' || kind === 'victory') [392, 494, 587, 784].forEach((n, i) => tone(n, .32, i * .13));
      else if (kind === 'find' || kind === 'buy') { tone(580, .12); tone(870, .20, .10); }
      else if (kind === 'hit') tone(90, .2, 0, 'triangle');
      else if (kind === 'jump') { tone(180, .34); tone(460, .32, .12); }
      else tone(390, .08);
    },
  };
}
