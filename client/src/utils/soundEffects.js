/**
 * soundEffects.js
 * Bundled match-start WAV, short CC0 interface cues and synthesized effects.
 * Asset URLs are fingerprinted by Vite and included in Docker/static builds.
 */

const AUDIO_FILES = {
  hover: new URL('../assets/audio/button-click.ogg', import.meta.url).href,
  matchStart: new URL('../assets/audio/match-start.wav', import.meta.url).href,
  click: new URL('../assets/audio/button-hover.wav', import.meta.url).href,
  messageSent: new URL('../assets/audio/message-sent.ogg', import.meta.url).href,
  messageReceived: new URL('../assets/audio/message-received.ogg', import.meta.url).href,
  strike: new URL('../assets/audio/strike-lost.ogg', import.meta.url).href,
  countdown: new URL('../assets/audio/countdown.ogg', import.meta.url).href,
  question: new URL('../assets/audio/question.ogg', import.meta.url).href,
  victory: new URL('../assets/audio/victory.ogg', import.meta.url).href,
  defeat: new URL('../assets/audio/defeat.ogg', import.meta.url).href,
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
    this.masterGain = null;
    this.activeSources = new Set();
    this.lastClipAt = new Map();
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
    const now = performance.now();
    const cooldown = key === 'strike' ? 250 : 60;
    if (now - (this.lastClipAt.get(key) ?? -Infinity) < cooldown) return;
    this.lastClipAt.set(key, now);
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
    const click = event => { if (enabled(control(event.target))) this.playClick(); };
    root.addEventListener('pointerdown', unlock, true);
    root.addEventListener('keydown', unlock, true);
    root.addEventListener('pointerover', hover);
    root.addEventListener('focusin', focus);
    root.addEventListener('click', click);
    return () => {
      root.removeEventListener('pointerdown', unlock, true);
      root.removeEventListener('keydown', unlock, true);
      root.removeEventListener('pointerover', hover);
      root.removeEventListener('focusin', focus);
      root.removeEventListener('click', click);
    };
  }

  getAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 1;
        this.masterGain.connect(this.audioCtx.destination);
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  createOscillator(ctx) {
    const source = ctx.createOscillator();
    this.activeSources.add(source);
    source.onended = () => { this.activeSources.delete(source); source.disconnect(); };
    return source;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    savePreference('pickme_sound_muted', this.isMuted);
    if (this.isMuted) {
      for (const clip of this.clips.values()) { clip.pause(); clip.currentTime = 0; }
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      }
      for (const source of this.activeSources) {
        try { source.stop(); } catch { /* A source may already have ended. */ }
      }
      this.activeSources.clear();
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
    } else if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(1, this.audioCtx.currentTime);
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
    this.playFile('messageSent', 0.28);
  }

  /**
   * Sound: Incoming bot or player message chime
   */
  playMessageReceived() {
    this.playFile('messageReceived', 0.32);
  }

  /**
   * Sound: Strike lost crunch / warning thud
   */
  playStrikeLost() {
    this.playFile('strike', 0.5);
  }

  /**
   * Sound: Victory Fanfare (Celebratory C Major triad)
   */
  playVictory() {
    this.playFile('victory', 0.55);
  }

  /**
   * Sound: Defeat (Descending minor tones)
   */
  playDefeat() {
    this.playFile('defeat', 0.5);
  }

  /**
   * Sound: Fast button click / reaction tap
   */
  playClick() {
    this.playFile('click', 0.25);
  }

  /**
   * Sound: Sub-bass double heartbeat thump (lub-dub) for critical countdown (<10s)
   */
  playHeartbeat(intensity = 1) {
    this.playFile('countdown', Math.min(0.35, 0.16 * intensity));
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
      const osc = this.createOscillator(ctx);
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(1150, now + 0.8);

      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(gain);
      gain.connect(this.masterGain);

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
    this.playStrikeLost();
  }

  /**
   * Sound: Grill Alibi prompt whoosh / gavel tap
   */
  playGrillWhoosh() {
    this.playFile('question', 0.3);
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
        const osc = this.createOscillator(ctx);
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);

        gain.gain.setValueAtTime(0.12, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

        osc.connect(gain);
        gain.connect(this.masterGain);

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
      const osc = this.createOscillator(ctx);
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);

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
