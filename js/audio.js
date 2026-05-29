/**
 * NeonAudio - Procedural sound synthesizer using Web Audio API
 */
const NeonAudio = {
  ctx: null,
  isMuted: false,
  musicOsc: null,
  musicFilter: null,
  musicLfo: null,
  musicGain: null,
  musicActive: false,

  init() {
    if (this.ctx) return;
    
    // Create Audio Context (standard + webkit fallback)
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      console.warn("Web Audio API not supported in this browser.");
      return;
    }
    
    this.ctx = new AudioContextClass();
    
    // Retrieve mute setting from localStorage
    const savedMute = localStorage.getItem("neon_arrow_muted");
    this.isMuted = savedMute === "true";
    
    // Update mute icon in UI if context exists
    this.updateMuteUI();
  },

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    localStorage.setItem("neon_arrow_muted", this.isMuted);
    
    // If we just unmuted, resume context if suspended
    if (!this.isMuted && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    // Start or stop music based on state
    if (this.isMuted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    
    this.updateMuteUI();
    return this.isMuted;
  },

  updateMuteUI() {
    const btn = document.getElementById("btn-audio-toggle");
    if (btn) {
      btn.innerText = this.isMuted ? "🔇" : "🔊";
      btn.classList.toggle("muted", this.isMuted);
    }
  },

  // --- SOUND EFFECTS ---

  /**
   * Play a clean retro synth-pluck sound when tapping an arrow
   */
  playTap() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    this.resumeCtx();

    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now); // A4
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08); // Pluck sweep up
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.13);
  },

  /**
   * Play a sweeping laser whoosh when an arrow escapes successfully
   */
  playEscape() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    this.resumeCtx();

    const now = this.ctx.currentTime;
    const duration = 0.35;
    
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + duration); // Ascending laser sweep
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(3000, now + duration);
    filter.Q.setValueAtTime(5, now);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + duration + 0.05);
  },

  /**
   * Play a low, vibrating neon buzz/rumble when arrows collide
   */
  playCollision() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    this.resumeCtx();

    const now = this.ctx.currentTime;
    const duration = 0.25;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, now);
    // Add rapid pitch modulation to simulate vibration/shake
    osc.frequency.linearRampToValueAtTime(60, now + 0.08);
    osc.frequency.linearRampToValueAtTime(100, now + 0.16);
    osc.frequency.linearRampToValueAtTime(50, now + duration);
    
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + duration + 0.05);
  },

  /**
   * Play a glowing major synth chord when the level is cleared
   */
  playVictory() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    this.resumeCtx();

    const now = this.ctx.currentTime;
    
    // Notes for C major chord (C4, E4, G4, C5)
    const frequencies = [261.63, 329.63, 392.00, 523.25];
    
    frequencies.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = idx * 0.06; // Arpeggiate
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.8);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.85);
    });
  },

  // --- BACKGROUND MUSIC ENGINE ---

  /**
   * Synthesize a continuous ambient retro-synth drone
   */
  startMusic() {
    this.init();
    if (this.isMuted || !this.ctx || this.musicActive) return;
    this.resumeCtx();

    const now = this.ctx.currentTime;
    this.musicActive = true;

    // Create Main Low-Frequency Bass Oscillator
    this.musicOsc = this.ctx.createOscillator();
    this.musicOsc.type = 'sawtooth';
    // Deep ambient note - G1 (approx 49Hz)
    this.musicOsc.frequency.setValueAtTime(49.0, now);

    // Create Filter to make it warm, retro, and glowing
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.setValueAtTime(250, now);
    this.musicFilter.Q.setValueAtTime(6, now);

    // Create an LFO to modulate the filter frequency (pulsing neon effect)
    this.musicLfo = this.ctx.createOscillator();
    this.musicLfo.frequency.setValueAtTime(0.2, now); // Very slow pulse: once every 5 seconds
    
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(150, now); // Sweep filter between 100Hz and 400Hz

    // Create main volume control
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.06, now); // Keep background volume low

    // Connections:
    // LFO -> LfoGain -> Filter Cutoff
    this.musicLfo.connect(lfoGain);
    lfoGain.connect(this.musicFilter.frequency);
    
    // BassOsc -> Filter -> MusicGain -> Output
    this.musicOsc.connect(this.musicFilter);
    this.musicFilter.connect(this.musicGain);
    this.musicGain.connect(this.ctx.destination);

    // Start Oscillators
    this.musicOsc.start(now);
    this.musicLfo.start(now);
  },

  /**
   * Turn off the background drone music
   */
  stopMusic() {
    if (!this.musicActive) return;
    
    const now = this.ctx ? this.ctx.currentTime : 0;
    
    // Fade out volume to avoid click pop
    if (this.musicGain && this.ctx) {
      try {
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
        this.musicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      } catch (e) {
        console.warn("Failed to fade out music:", e);
      }
    }
    
    // Stop after fade out
    setTimeout(() => {
      if (this.musicOsc) {
        try { this.musicOsc.stop(); } catch(e) {}
        this.musicOsc = null;
      }
      if (this.musicLfo) {
        try { this.musicLfo.stop(); } catch(e) {}
        this.musicLfo = null;
      }
      this.musicFilter = null;
      this.musicGain = null;
      this.musicActive = false;
    }, 350);
  },

  resumeCtx() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
};
