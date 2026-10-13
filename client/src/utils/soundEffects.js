/**
 * soundEffects.js
 * Bundled user-provided hover/start WAVs plus synthesized game effects.
 * Asset URLs are fingerprinted by Vite and included in Docker/static builds.
 */

const AUDIO_FILES = {
  hover: new URL('../assets/audio/button-hover.wav', import.meta.url).href,
  matchStart: new URL('../assets/audio/match-start.wav', import.meta.url).href,
};
const readPreference = key => {
  try { return localStorage.getItem(key) === 'true'; } catch { return false; }
};
const savePreference = (key, value) => {
  try { localStorage.setItem(key, String(value)); } catch { /* Audio still works without persistent storage. */ }
};

export class SoundManager {
  constructor() {
    this.audioCtx = null;
    this.isMuted = readPreference('pickme_sound_muted');
    this.isVoiceMuted = readPreference('pickme_voice_muted');
    this.clips = new Map();
    this.lastHoverAt = -Infinity;
    this.isUnlocked = false;
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) listener();
  }

  playFile(key, volume) {
    if (this.isMuted || !this.isUnlocked || typeof Audio === 'undefined') return;
    try {
      let clip = this.clips.get(key);
      if (!clip) {
        clip = new Audio(AUDIO_FILES[key]);
        clip.preload = 'auto';
        this.clips.set(key, clip);
      }
      clip.pause();
      clip.currentTime = 0;
      clip.volume = volume;
      clip.play()?.catch(() => { /* Browsers may deny autoplay; never interrupt the game. */ });
    } catch { /* Unavailable media does not block gameplay. */ }
  }

  playHover() {
    if (this.isMuted || !this.isUnlocked) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 100) return;
    this.lastHoverAt = now;
    this.playFile('hover', 0.25);
  }

  playMatchStart() {
    this.clips.get('hover')?.pause();
    this.playFile('matchStart', 0.65);
  }

  bindInteractions(root = document) {
    const control = target => target?.closest?.('button, a[href], [role="button"]');
    const enabled = element => element && !element.disabled && element.getAttribute('aria-disabled') !== 'true';
    const unlock = () => {
      this.isUnlocked = true;
      if (!this.isMuted) this.getAudioContext();
    };
    const hover = event => {
      if (event.pointerType === 'touch') return;
      const element = control(event.target);
      if (enabled(element) && !element.contains(event.relatedTarget)) this.playHover();
    };
    const focus = event => { if (enabled(control(event.target))) this.playHover(); };
    root.addEventListener('pointerdown', unlock, true);
    root.addEventListener('keydown', unlock, true);
    root.addEventListener('pointerover', hover);
    root.addEventListener('focusin', focus);
    return () => {
      root.removeEventListener('pointerdown', unlock, true);
      root.removeEventListener('keydown', unlock, true);
      root.removeEventListener('pointerover', hover);
      root.removeEventListener('focusin', focus);
    };
  }

  getAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    savePreference('pickme_sound_muted', this.isMuted);
    if (this.isMuted) {
      for (const clip of this.clips.values()) { clip.pause(); clip.currentTime = 0; }
      this.audioCtx?.suspend().catch(() => {});
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
    }
    this.notify();
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  toggleVoice() {
    this.isVoiceMuted = !this.isVoiceMuted;
    savePreference('pickme_voice_muted', this.isVoiceMuted);
    if (this.isVoiceMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.notify();
    return this.isVoiceMuted;
  }

  getVoiceMuted() {
    return this.isVoiceMuted;
  }

  /**
   * Sound: Soft message sent pop
   */
  playMessageSent() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // Ignore audio failure
    }
  }

  /**
   * Sound: Incoming bot or player message chime
   */
  playMessageReceived() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.06); // A5

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Strike lost crunch / warning thud
   */
  playStrikeLost() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Victory Fanfare (Celebratory C Major triad)
   */
  playVictory() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);

        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.4);
      });
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Defeat (Descending minor tones)
   */
  playDefeat() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const notes = [440, 415.3, 392, 349.23];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.3);
      });
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Fast button click / reaction tap
   */
  playClick() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Sub-bass double heartbeat thump (lub-dub) for critical countdown (<10s)
   */
  playHeartbeat(intensity = 1) {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const gainVal = Math.min(0.4, 0.22 * intensity);

      // 1st Thump (Lub)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(65, now);
      osc1.frequency.exponentialRampToValueAtTime(38, now + 0.09);
      gain1.gain.setValueAtTime(gainVal, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.09);

      // 2nd Thump (Dub - 110ms later)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(58, now + 0.11);
      osc2.frequency.exponentialRampToValueAtTime(34, now + 0.21);
      gain2.gain.setValueAtTime(gainVal * 0.85, now + 0.11);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.11);
      osc2.stop(now + 0.21);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Biometric Scan Tension Riser (sweeps from 260Hz to 1150Hz over 0.8s)
   */
  playScanRiser() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(1150, now + 0.8);

      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.85);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Heavy Strike Shatter crunch (sawtooth distortion drop)
   */
  playStrikeShatter() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.4);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Grill Alibi prompt whoosh / gavel tap
   */
  playGrillWhoosh() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.12);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Detective Perk Activation (cyber power-up arpeggio)
   */
  playPerkActivated() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freqs = [350, 523.25, 698.46, 880, 1046.5];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);

        gain.gain.setValueAtTime(0.12, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.25);
      });
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Sound: Radio dispatcher click / chirp
   */
  playRadioChirp() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // Ignore
    }
  }

  /**
   * Voice Dispatcher: Native Web Speech API synthetic radio announcer
   */
  dispatchVoice(text) {
    if (this.isVoiceMuted || this.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      this.playRadioChirp();
      window.speechSynthesis.cancel(); // cancel previous speech queue

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 0.88; // subtle robotic depth
      utterance.rate = 1.06;  // crisp tactical dispatch tempo
      utterance.volume = 0.75;

      const voices = window.speechSynthesis.getVoices();
      // Try to find a standard English voice
      const preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('David') || v.name.includes('Zira')));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      // Speech synthesis fallback
    }
  }
}

export const sounds = new SoundManager();
