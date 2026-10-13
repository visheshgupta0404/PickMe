import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { SoundManager } from '../src/utils/soundEffects.js';

let clips, sources, gains, speech, stored;
const saved = { Audio: globalThis.Audio, window: globalThis.window, localStorage: globalThis.localStorage, SpeechSynthesisUtterance: globalThis.SpeechSynthesisUtterance, fetch: globalThis.fetch };
beforeEach(() => {
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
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
    sampleRate = 48000;
    createBuffer(channels, length, sampleRate) { return { length, sampleRate, getChannelData: () => new Float32Array(length) }; }
    async decodeAudioData() { return { length: 100, sampleRate: 48000, numberOfChannels: 1, getChannelData: () => Float32Array.from({ length: 100 }, (_, i) => i < 48 ? 0 : 0.2) }; }
    createBufferSource() { const source = { playbackRate: { value: 1 }, stops: [], connect(target) { this.target = target; }, start(time, offset) { this.startTime = time; this.offset = offset; }, stop(time) { this.stops.push(time); }, disconnect() {} }; sources.push(source); return source; }
    createGain() { const gain = { disconnect() {}, gain: parameter(), connect(target) { this.target = target; } }; gains.push(gain); return gain; }
    createOscillator() { const source = { frequency: parameter(), stops: [], connect(target) { this.target = target; }, start() {}, stop(time) { this.stops.push(time); }, disconnect() {} }; sources.push(source); return source; }
    resume() { return Promise.resolve(); }
  } };
});
afterEach(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
  }
});

test('predecoded cues start immediately, trim silence, allow rapid clicks and obey mute', async () => {
  const manager = new SoundManager();
  await manager.preload();
  assert.equal(manager.clips.size, 9);
  manager.playVictory(); assert.equal(sources.length, 0);
  manager.isUnlocked = true;
  manager.playMessageSent(); manager.playMessageReceived(); manager.playVictory(); manager.playDefeat(); manager.playHeartbeat(); manager.playGrillWhoosh();
  manager.playClick(); manager.playClick();
  assert.equal(sources.length, 8);
  assert.ok(sources.every(source => source.startTime === manager.audioCtx.currentTime));
  assert.ok(sources.every(source => source.offset === 47 / 48000));
  assert.equal(clips.length, 0, 'no HTML media startup on events');
  manager.toggleMute();
  assert.ok(sources.every(source => source.stops.length === 1));
  manager.playMatchStart(); manager.playClick();
  assert.equal(sources.length, 8);
  assert.equal(new SoundManager().getMuted(), true);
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
  assert.equal(sources.length, 1);
  let notices = 0;
  const off = manager.subscribe(() => notices++);
  manager.toggleMute(); manager.toggleVoice(); assert.equal(notices, 2);
  off(); manager.toggleMute(); assert.equal(notices, 2);
});

test('loading failure uses immediate fallback and never replays an old event', async () => {
  const manager = new SoundManager(); manager.isUnlocked = true;
  globalThis.fetch = async () => { throw new Error('Unavailable'); };
  manager.playClick();
  assert.equal(sources.length, 1);
  assert.equal(sources[0].startTime, manager.audioCtx.currentTime);
  await manager.preload();
  assert.equal(sources.length, 1);
  assert.equal(manager.clips.size, 0);
});

test('typing emits one immediate short buffer per physical key, not repeats or input duplicates', () => {
  const manager = new SoundManager();
  const handlers = new Map();
  const root = { addEventListener: (name, fn) => handlers.set(name, fn), removeEventListener: name => handlers.delete(name) };
  const field = { tagName: 'INPUT', type: 'text', disabled: false, readOnly: false, closest: () => field };
  const unbind = manager.bindInteractions(root);
  handlers.get('pointerdown')({ target: field });
  const cached = manager.keyboardBuffer;
  handlers.get('keydown')({ target: field, key: 'a', timeStamp: 100 });
  handlers.get('beforeinput')({ target: field, inputType: 'insertText', timeStamp: 101 });
  assert.equal(sources.length, 1, 'keydown and beforeinput must not produce duplicate clicks');
  assert.equal(sources[0].buffer, cached);
  assert.equal(sources[0].startTime, manager.audioCtx.currentTime, 'no artificial scheduling delay');
  assert.ok(cached.length / cached.sampleRate <= 0.033);
  handlers.get('keydown')({ target: field, key: 'b', timeStamp: 110 });
  assert.equal(sources.length, 2, 'rapid distinct keys are not throttled or restarted');
  handlers.get('keydown')({ target: field, key: 'b', repeat: true, timeStamp: 500 });
  handlers.get('beforeinput')({ target: field, inputType: 'insertText', timeStamp: 501 });
  handlers.get('keydown')({ target: field, key: 'Shift', timeStamp: 510 });
  handlers.get('keydown')({ target: field, key: 'v', ctrlKey: true, timeStamp: 520 });
  assert.equal(sources.length, 2);
  manager.toggleMute();
  handlers.get('keydown')({ target: field, key: 'c', timeStamp: 600 });
  assert.equal(sources.length, 2, 'master mute silences typing');
  assert.ok(sources.every(source => source.stops.length > 0));
  unbind(); assert.equal(handlers.size, 0);
});

test('soft-keyboard edits click once while paste and read-only fields stay silent', () => {
  const manager = new SoundManager();
  const handlers = new Map();
  const field = { tagName: 'TEXTAREA', closest: () => field };
  manager.bindInteractions({ addEventListener: (name, fn) => handlers.set(name, fn), removeEventListener() {} });
  handlers.get('beforeinput')({ target: field, inputType: 'insertText', timeStamp: 100 });
  assert.equal(sources.length, 1);
  handlers.get('beforeinput')({ target: field, inputType: 'insertFromPaste', timeStamp: 101 });
  field.readOnly = true;
  handlers.get('keydown')({ target: field, key: 'a', timeStamp: 200 });
  assert.equal(sources.length, 1);
});
