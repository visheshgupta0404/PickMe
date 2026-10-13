/**
 * soundEffects.js
 * Bundled match-start WAV, short CC0 interface cues and synthesized effects.
 * Asset URLs are fingerprinted by Vite and included in Docker/static builds.
 */

const AUDIO_FILES = {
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
    this.isUnlocked = false;
    this.listeners = new Set();
    this.masterGain = null;
    this.activeSources = new Set();
    this.lastClipAt = new Map();
    this.keyboardBuffer = null;
    this.preloadPromise = null;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) listener();
  }

  preload() {
    if (this.preloadPromise) return this.preloadPromise;
    const ctx = this.getAudioContext();
    if (!ctx) return Promise.resolve();
    this.prepareKeyboardBuffer(ctx);
    this.preloadPromise = Promise.all(Object.entries(AUDIO_FILES).map(async ([key, url]) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Audio unavailable');
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        // Skip leading silence across every channel without altering the asset.
        let first = buffer.length;
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const samples = buffer.getChannelData(channel);
          const index = samples.findIndex(sample => Math.abs(sample) > 0.001);
          if (index >= 0) first = Math.min(first, index);
        }
        const offset = first < buffer.length ? Math.max(0, first - 1) / buffer.sampleRate : 0;
        this.clips.set(key, { buffer, offset });
      } catch { /* Use immediate synthesized feedback if loading fails. */ }
    }));
    return this.preloadPromise;
  }

  playFile(key, volume) {
    if (this.isMuted || !this.isUnlocked) return;
    const now = performance.now();
    if (key === 'strike' && now - (this.lastClipAt.get(key) ?? -Infinity) < 250) return;
    this.lastClipAt.set(key, now);
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const clip = this.clips.get(key);
      const source = ctx.createBufferSource();
      source.buffer = clip?.buffer ?? this.prepareKeyboardBuffer(ctx);
      const gain = ctx.createGain();
      gain.gain.value = volume;
      source.connect(gain);
      gain.connect(this.masterGain);
      this.activeSources.add(source);
      source.onended = () => { this.activeSources.delete(source); source.disconnect(); gain.disconnect(); };
      source.start(ctx.currentTime, clip?.offset ?? 0);
    } catch { /* Unavailable media does not block gameplay. */ }
  }

  playHover() {
    // Hover and focus remain silent; feedback is played only on click.
  }

  playMatchStart() {
    this.playFile('matchStart', 0.65);
  }

  prepareKeyboardBuffer(ctx) {
    if (this.keyboardBuffer) return this.keyboardBuffer;
    // A cached 32 ms switch click: crisp contact transient and damped housing
    // resonance. No fetch, media decoder, timeout or playback queue per key.
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.032), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let seed = 719;
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const attack = Math.min(1, t / 0.0005);
      samples[i] = attack * (0.11 * noise * Math.exp(-t * 420) +
        0.055 * Math.sin(2 * Math.PI * 1850 * t) * Math.exp(-t * 210) +
        0.035 * Math.sin(2 * Math.PI * 430 * t) * Math.exp(-t * 170));
    }
    this.keyboardBuffer = buffer;
    return buffer;
  }

  playKeyPress() {
    if (this.isMuted || !this.isUnlocked) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const source = ctx.createBufferSource();
      source.buffer = this.prepareKeyboardBuffer(ctx);
      source.playbackRate.value = 0.97 + Math.random() * 0.06;
      source.connect(this.masterGain);
      this.activeSources.add(source);
      source.onended = () => { this.activeSources.delete(source); source.disconnect(); };
      source.start(ctx.currentTime);
    } catch { /* Audio must never interfere with typing. */ }
  }

  bindInteractions(root = document) {
    // Decode while the page opens, rather than when the player requests a cue.
    void this.preload();
    const control = target => target?.closest?.('button, a[href], [role="button"]');
    const enabled = element => element && !element.disabled && element.getAttribute('aria-disabled') !== 'true';
    const unlock = () => {
      this.isUnlocked = true;
      if (!this.isMuted) {
        const ctx = this.getAudioContext();
        if (ctx) this.prepareKeyboardBuffer(ctx);
      }
    };
    const editable = target => {
      const field = target?.closest?.('input, textarea, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]');
      if (!field || field.disabled || field.readOnly) return null;
      if (field.tagName === 'INPUT' && !['text', 'search', 'email', 'tel', 'url', 'password', 'number'].includes(field.type)) return null;
      return field;
    };
    let lastKeyField = null;
    let lastKeyAt = -Infinity;
    const keydown = event => {
      unlock();
      const field = editable(event.target);
      if (!field) return;
      lastKeyField = field;
      lastKeyAt = event.timeStamp;
      if (event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key?.length !== 1 && !['Backspace', 'Delete', 'Enter'].includes(event.key)) return;
      this.playKeyPress();
    };
    const beforeinput = event => {
      const field = editable(event.target);
      if (!field || event.isComposing || !['insertText', 'insertLineBreak', 'insertParagraph', 'deleteContentBackward', 'deleteContentForward'].includes(event.inputType)) return;
      // Physical keyboards emit both events. Soft keyboards may emit only
      // beforeinput; one edit gets one cue, never an extra input/change cue.
      if (field === lastKeyField && event.timeStamp - lastKeyAt < 100) return;
      unlock();
      this.playKeyPress();
    };
    const click = event => { if (enabled(control(event.target))) this.playClick(); };
    root.addEventListener('pointerdown', unlock, true);
    root.addEventListener('keydown', keydown, true);
    root.addEventListener('beforeinput', beforeinput, true);
    root.addEventListener('click', click);
    return () => {
      root.removeEventListener('pointerdown', unlock, true);
      root.removeEventListener('keydown', keydown, true);
      root.removeEventListener('beforeinput', beforeinput, true);
      root.removeEventListener('click', click);
    };
  }

  getAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass({ latencyHint: 'interactive' });
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 1;
        this.masterGain.connect(this.audioCtx.destination);
      }
    }
    if (this.isUnlocked && this.audioCtx && this.audioCtx.state === 'suspended') {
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
