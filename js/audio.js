// Procedural Web Audio API sound effects for Abqareno
const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = 'sine', volume = 0.14) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      playTone(230, 480, 0.14, 'triangle', 0.14);
    },
    land() {
      playTone(130, 60, 0.08, 'sine', 0.12);
    },
    grab() {
      playTone(300, 380, 0.07, 'square', 0.06);
    },
    release() {
      playTone(340, 220, 0.07, 'square', 0.05);
    },
    switchOn() {
      playTone(440, 660, 0.14, 'triangle', 0.14);
    },
    switchOff() {
      playTone(380, 260, 0.12, 'triangle', 0.08);
    },
    splash() {
      playTone(220, 90, 0.22, 'sine', 0.14);
      setTimeout(() => playTone(320, 140, 0.16, 'triangle', 0.08), 50);
    },
    gravityFlip(up) {
      playTone(up ? 260 : 540, up ? 620 : 220, 0.28, 'sine', 0.16);
    },
    death() {
      playTone(240, 75, 0.32, 'sawtooth', 0.12);
    },
    win() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, n * 1.01, 0.22, 'triangle', 0.14), i * 95);
      });
    },
    impact(strength = 1) {
      const vol = Math.min(0.14, 0.04 + strength * 0.02);
      playTone(120, 50, 0.1, 'triangle', vol);
    }
  };
})();
