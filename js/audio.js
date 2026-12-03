// js/audio.js — WebAudio tone generation. Exposes window.GameAudio.
// No audio files are loaded. All sounds are synthesized at runtime.
// (Assigned to window.GameAudio to avoid shadowing the browser's
//  built-in window.Audio / HTMLAudioElement constructor.)

(function () {
  "use strict";

  // ============================================================
  // Task 31: Lazy AudioContext — created on first use
  // ============================================================
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume if suspended (browsers suspend until a user gesture)
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  // ============================================================
  // Task 32: Mute flag
  // ============================================================
  let _muted = false;

  // ============================================================
  // Task 33: Private tone helper
  // Returns a Promise that resolves when the tone finishes.
  // type: OscillatorNode type ("sine" | "square" | "sawtooth" | "triangle")
  // ============================================================
  function playTone(frequency, duration, type, gainValue) {
    return new Promise(function (resolve) {
      if (_muted) {
        resolve();
        return;
      }

      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(frequency, c.currentTime);

      gain.gain.setValueAtTime(gainValue || 0.3, c.currentTime);
      // Brief fade-out at end to avoid clicks
      gain.gain.linearRampToValueAtTime(0, c.currentTime + duration);

      osc.connect(gain);
      gain.connect(c.destination);

      osc.start(c.currentTime);
      osc.stop(c.currentTime + duration);

      osc.onended = resolve;
      // Hardening: if the context is suspended (autoplay policy), onended
      // never fires — resolve on a timer too so no tone promise can hang.
      setTimeout(resolve, duration * 1000 + 150);
    });
  }

  // ============================================================
  // Task 34: Audio.playHandshake()
  // Simulates: dial tone → busy chirps → carrier negotiation → silence
  // Returns a Promise that resolves when the full sequence ends.
  // ============================================================
  async function playHandshake() {
    if (_muted) return;

    // Dial tone: two frequencies mixed (350 Hz + 440 Hz, typical PSTN)
    await playTone(350, 0.6, "sine", 0.2);
    await playTone(440, 0.6, "sine", 0.2);

    // Short pause
    await pause(80);

    // Busy chirps (ATDT dialing pulses)
    for (let i = 0; i < 5; i++) {
      await playTone(480, 0.08, "square", 0.25);
      await pause(60);
      await playTone(620, 0.08, "square", 0.25);
      await pause(40);
    }

    await pause(200);

    // Remote carrier answer — high-pitched sine warble
    await playTone(2100, 0.3, "sine", 0.15);
    await pause(50);
    await playTone(1800, 0.2, "sine", 0.15);
    await pause(50);

    // Handshake negotiation: descending chirp sequence
    const freqs = [2400, 2200, 2000, 1800, 1600, 1400, 1200, 1000];
    for (const f of freqs) {
      await playTone(f, 0.07, "sawtooth", 0.18);
      await pause(20);
    }

    // Carrier lock: steady tone then fade
    await playTone(1200, 0.4, "sine", 0.2);
    await pause(100);
    await playTone(2400, 0.2, "sine", 0.1);

    // Final silence gap before CONNECT banner
    await pause(300);
  }

  // ============================================================
  // Task 35: Audio.playKeyClick() — ≤10 ms low-gain tick
  // ============================================================
  function playKeyClick() {
    if (_muted) return;
    // Very short noise burst — use a triangle oscillator at high freq
    playTone(800, 0.008, "triangle", 0.04);
  }

  // ============================================================
  // Task 36: Audio.playSelect() — short mid-frequency confirmation beep
  // ============================================================
  function playSelect() {
    if (_muted) return;
    playTone(660, 0.08, "sine", 0.25);
  }

  // ============================================================
  // Helper: pause for ms milliseconds
  // ============================================================
  function pause(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  // ============================================================
  // Task 31: Assign window.GameAudio (avoids collision with the
  // browser's built-in window.Audio / HTMLAudioElement constructor)
  // ============================================================
  window.GameAudio = {
    // Task 34
    playHandshake: playHandshake,
    // Task 35
    playKeyClick: playKeyClick,
    // Task 36
    playSelect: playSelect,
    // Task 32
    setMuted: function (bool) { _muted = !!bool; },
    isMuted: function () { return _muted; }
  };

})();
