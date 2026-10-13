import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { SoundManager } from '../src/utils/soundEffects.js';

let clips, sources, gains, speech, stored;
const saved = { Audio: globalThis.Audio, window: globalThis.window, localStorage: globalThis.localStorage, SpeechSynthesisUtterance: globalThis.SpeechSynthesisUtterance };
beforeEach(() => {
  clips = []; sources = []; gains = []; stored = new Map();
  speech = { cancelled: 0, spoken: 0, cancel() { this.cancelled++; }, getVoices: () => [], speak() { this.spoken++; } };
  globalThis.localStorage = { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) };
  globalThis.Audio = class {
    constructor(src) { this.src = src; this.plays = 0; this.pauses = 0; clips.push(this); }
    play() { this.plays++; return Promise.resolve(); }
    pause() { this.pauses++; }
  };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const parameter = () => ({ value: 1, setValueAtTime(value) { this.value = value; }, cancelScheduledValues() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  globalThis.window = { speechSynthesis: speech, AudioContext: class {
    constructor() { this.state = 'running'; this.currentTime = 1; this.destination = {}; }
    createGain() { const gain = { gain: parameter(), connect(target) { this.target = target; } }; gains.push(gain); return gain; }
    createOscillator() { const source = { frequency: parameter(), stops: [], connect(target) { this.target = target; }, start() {}, stop(time) { this.stops.push(time); }, disconnect() {} }; sources.push(source); return source; }
    resume() { return Promise.resolve(); }
  } };
});
afterEach(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
  }
});

test('bundled events stay silent until activation and stop under master mute', () => {
  const manager = new SoundManager();
  manager.playVictory(); assert.equal(clips.length, 0);
  manager.isUnlocked = true;
  manager.playMessageSent(); manager.playMessageReceived(); manager.playVictory(); manager.playDefeat(); manager.playHeartbeat(); manager.playGrillWhoosh();
  assert.equal(clips.length, 6);
  assert.ok(clips.some(clip => clip.src.endsWith('/victory.ogg')));
  manager.toggleMute();
  assert.ok(clips.every(clip => clip.pauses >= 2 && clip.currentTime === 0));
  const attempts = clips.reduce((total, clip) => total + clip.plays, 0);
  manager.playHover(); manager.playMatchStart(); manager.playClick(); manager.playMessageReceived();
  assert.equal(clips.reduce((total, clip) => total + clip.plays, 0), attempts);
  assert.equal(new SoundManager().getMuted(), true, 'mute preference survives reload');
});

test('master mute kills active and scheduled synthesis and speech without resuming old effects', () => {
  const manager = new SoundManager();
  manager.isUnlocked = true;
  manager.playScanRiser(); manager.playPerkActivated(); manager.dispatchVoice('Test dispatcher');
  assert.ok(sources.length > 1);
  assert.equal(speech.spoken, 1);
  assert.ok(gains.slice(1).every(gain => gain.target === manager.masterGain), 'all synthesized effects use the master output');
  manager.toggleMute();
  assert.equal(manager.masterGain.gain.value, 0);
  assert.equal(manager.activeSources.size, 0);
  assert.ok(sources.every(source => source.stops.at(-1) === undefined), 'scheduled notes stopped immediately');
  const priorSources = sources.length;
  manager.playScanRiser(); manager.dispatchVoice('Must remain silent');
  assert.equal(sources.length, priorSources); assert.equal(speech.spoken, 1);
  manager.toggleMute();
  assert.equal(manager.masterGain.gain.value, 1);
  assert.equal(sources.length, priorSources, 'unmuting does not create or restart old effects');
  assert.ok(speech.cancelled >= 2);
});

test('duplicate strike notifications produce one cue and mute subscribers stay synchronized', () => {
  const manager = new SoundManager(); manager.isUnlocked = true;
  manager.playStrikeLost(); manager.playStrikeShatter();
  assert.equal(clips.length, 1); assert.equal(clips[0].plays, 1);
  let notices = 0;
  const off = manager.subscribe(() => notices++);
  manager.toggleMute(); manager.toggleVoice(); assert.equal(notices, 2);
  off(); manager.toggleMute(); assert.equal(notices, 2);
});

test('browser autoplay rejection is handled without an unhandled promise', async () => {
  const manager = new SoundManager(); manager.isUnlocked = true;
  manager.playClick();
  clips[0].play = () => Promise.reject(new Error('NotAllowedError'));
  manager.lastClipAt.clear(); manager.playClick();
  await new Promise(resolve => setTimeout(resolve, 0));
});
