/**
 * Lightweight procedural Web Audio synthesizer for chimes, water splashes, and coin clinks.
 */
export function createAudioEngine() {
  let ctx = null;

  function ensureContext() {
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        try {
          ctx = new AudioCtor();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.05) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return function playSfx(kind, muted = false) {
    if (muted) return;
    if (kind === 'coin') {
      playTone(880, 0.11, 'triangle', 0.045);
    } else if (kind === 'build') {
      playTone(392, 0.14, 'triangle', 0.06);
      playTone(587.33, 0.18, 'sine', 0.05);
    } else if (kind === 'upgrade') {
      playTone(523.25, 0.14, 'triangle', 0.055);
      playTone(783.99, 0.22, 'sine', 0.055);
    } else if (kind === 'alert') {
      playTone(220, 0.18, 'sawtooth', 0.035);
    }
  };
}
