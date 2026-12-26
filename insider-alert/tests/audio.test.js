const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createAudioTestEnv({ initialMuted = null } = {}) {
  const listeners = new Map();
  const winListeners = new Map();
  const storage = new Map();
  if (initialMuted !== null) {
    storage.set("insider-alert-sound-muted-v1", initialMuted);
  }

  let createdContexts = 0;
  let lastContext = null;
  let nextTimerId = 0;
  const timers = new Map();

  class FakeAudioParam {
    constructor(initial = 0) {
      this.value = initial;
      this.calls = [];
    }
    setValueAtTime(v, t) {
      this.value = v;
      this.calls.push(["setValueAtTime", v, t]);
    }
    linearRampToValueAtTime(v, t) {
      this.value = v;
      this.calls.push(["linearRampToValueAtTime", v, t]);
    }
    exponentialRampToValueAtTime(v, t) {
      assert.ok(v > 0, "exponentialRampToValueAtTime target must be > 0");
      this.value = v;
      this.calls.push(["exponentialRampToValueAtTime", v, t]);
    }
    setTargetAtTime(v, t, tc) {
      this.value = v;
      this.calls.push(["setTargetAtTime", v, t, tc]);
    }
    cancelScheduledValues(t) {
      this.calls.push(["cancelScheduledValues", t]);
    }
  }

  class FakeOscillator {
    constructor() {
      this.type = "sine";
      this.frequency = new FakeAudioParam(440);
      this.started = false;
      this.stopped = false;
      this.onended = null;
      this.connections = [];
    }
    connect(node) { this.connections.push(node); }
    disconnect() {}
    start() { this.started = true; }
    stop() {
      this.stopped = true;
      if (this.onended) this.onended();
    }
  }

  class FakeGainNode {
    constructor() {
      this.gain = new FakeAudioParam(1);
      this.connections = [];
    }
    connect(node) { this.connections.push(node); }
    disconnect() {}
  }

  class FakeBiquadFilterNode {
    constructor() {
      this.type = "lowpass";
      this.frequency = new FakeAudioParam(350);
      this.Q = new FakeAudioParam(1);
      this.connections = [];
    }
    connect(node) { this.connections.push(node); }
    disconnect() {}
  }

  class FakeDynamicsCompressorNode {
    constructor() {
      this.threshold = new FakeAudioParam(-24);
      this.knee = new FakeAudioParam(30);
      this.ratio = new FakeAudioParam(12);
      this.attack = new FakeAudioParam(0.003);
      this.release = new FakeAudioParam(0.25);
      this.connections = [];
    }
    connect(node) { this.connections.push(node); }
    disconnect() {}
  }

  class FakeAudioContext {
    constructor() {
      createdContexts += 1;
      this.currentTime = 1.0;
      this.state = "suspended";
      this.destination = {};
      this.oscillators = [];
      this.gainNodes = [];
      lastContext = this;
    }
    createDynamicsCompressor() {
      return new FakeDynamicsCompressorNode();
    }
    createGain() {
      const gainNode = new FakeGainNode();
      this.gainNodes.push(gainNode);
      return gainNode;
    }
    createBiquadFilter() {
      return new FakeBiquadFilterNode();
    }
    createOscillator() {
      const osc = new FakeOscillator();
      this.oscillators.push(osc);
      return osc;
    }
    resume() {
      this.state = "running";
      return Promise.resolve();
    }
    suspend() {
      this.state = "suspended";
      return Promise.resolve();
    }
  }

  const sandbox = {
    window: {
      AudioContext: FakeAudioContext,
      addEventListener(type, fn) {
        if (!winListeners.has(type)) winListeners.set(type, []);
        winListeners.get(type).push(fn);
      },
      setTimeout(fn) {
        const timerId = ++nextTimerId;
        timers.set(timerId, fn);
        return timerId;
      },
      clearTimeout: timerId => timers.delete(timerId)
    },
    document: {
      hidden: false,
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      }
    },
    localStorage: {
      getItem: key => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, val) => storage.set(key, String(val))
    },
    performance: { now: () => 1000 },
    console
  };

  const audioSource = fs.readFileSync(
    path.resolve(__dirname, "..", "audio.js"),
    "utf8"
  );
  vm.runInNewContext(
    `${audioSource}\nthis.__SoundFX = SoundFX;`,
    sandbox
  );

  return {
    SoundFX: sandbox.__SoundFX,
    getCreatedContexts: () => createdContexts,
    getLastContext: () => lastContext,
    getTimerCount: () => timers.size,
    triggerGesture(type = "pointerdown") {
      for (const fn of listeners.get(type) || []) fn();
    },
    triggerLifecycle(type) {
      if (type === "visibilitychange") {
        sandbox.document.hidden = true;
        for (const fn of listeners.get("visibilitychange") || []) fn();
      } else if (type === "pagehide") {
        for (const fn of winListeners.get("pagehide") || []) fn();
      }
    },
    storage
  };
}

test("SoundFX defers its three-bus AudioContext until a user gesture", async () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();

  assert.equal(env.getCreatedContexts(), 0);
  assert.equal(sfx.context, null);

  // Calling play before gesture must not create AudioContext
  sfx.play("uiClick");
  assert.equal(env.getCreatedContexts(), 0);

  assert.equal(await sfx.unlock(), false);
  assert.equal(env.getCreatedContexts(), 0);

  env.triggerGesture("pointerdown");
  assert.equal(env.getCreatedContexts(), 1);
  assert.ok(sfx.compressor);
  assert.ok(sfx.masterGain);
  assert.ok(sfx.bgmBus);
  assert.ok(sfx.sfxBus);
  assert.ok(sfx.uiBus);
  assert.ok(Math.abs(sfx.masterGain.gain.value - 0.4) < 0.001);
  assert.equal(sfx.compressor.threshold.value, -12);
  assert.equal(sfx.compressor.ratio.value, 6);
  assert.equal(sfx.compressor.attack.value, 0.003);
  assert.equal(sfx.compressor.release.value, 0.18);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(env.getLastContext().oscillators.length > 0, "menu BGM starts after gesture");
});

test("SoundFX routes distinct gameplay and UI cues through sine/triangle voices", () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("click");

  const cues = [
    "uiClick",
    "modalToggle",
    "interact",
    "evidencePickup",
    "objectiveComplete",
    "answerCorrect",
    "answerWrong",
    "missionComplete",
    "gameVictory",
    "purchase",
    "badge",
    "locked",
    "correct",
    "incorrect",
    "mission",
    "complete",
    "step"
  ];

  for (const cue of cues) {
    sfx.play(cue);
  }
  sfx.playVoiceBlip(420);
  sfx.playAlertAlarm();

  const ctx = env.getLastContext();
  assert.ok(ctx.oscillators.length >= cues.length);
  for (const osc of ctx.oscillators) {
    assert.ok(
      osc.type === "sine" || osc.type === "triangle",
      `Expected sine/triangle wave, got ${osc.type}`
    );
  }
});

test("button cues use soft playful pitches, throttle repeats, and stop immediately on mute", () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("click");
  const context = env.getLastContext();

  sfx.playButtonHover();
  sfx.playButtonHover();
  assert.equal(context.oscillators.length, 1);
  assert.equal(context.oscillators[0].type, "triangle");
  assert.deepEqual(
    Array.from(context.oscillators[0].frequency.calls, call => `${call[0]}:${call[1]}`),
    ["setValueAtTime:620", "setTargetAtTime:920"]
  );

  sfx.playButtonClick();
  sfx.playButtonClick();
  const clickNotes = context.oscillators.slice(1);
  assert.deepEqual(
    Array.from(clickNotes, oscillator => oscillator.frequency.value),
    [420, 880, 660]
  );

  sfx.playLockedButton();
  const activeVoices = Array.from(context.oscillators);
  assert.equal(sfx.toggleMuted(), true);
  assert.ok(activeVoices.every(oscillator => oscillator.stopped));
  assert.equal(sfx.masterGain.gain.value, 0);
});

test("voice envelope ramps up to its peak before the exponential release", () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("click");
  const context = env.getLastContext();
  const before = context.gainNodes.length;

  sfx.playTone(440, 0, 0.25, "sine", 0.8);

  const envelope = context.gainNodes[before].gain.calls;
  assert.deepEqual(
    Array.from(envelope, call => call[0]),
    [
      "setValueAtTime",
      "linearRampToValueAtTime",
      "setValueAtTime",
      "exponentialRampToValueAtTime"
    ]
  );
  assert.ok(Math.abs(envelope[1][1] - 0.8) < 0.001);
});

test("SoundFX persists mute state, zeroes gain on mute, and suspends on pagehide", () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("keydown");

  assert.equal(sfx.toggleMuted(), true);
  assert.equal(env.storage.get("insider-alert-sound-muted-v1"), "1");
  assert.equal(sfx.masterGain.gain.value, 0);
  assert.equal(env.getLastContext().state, "suspended");

  assert.equal(sfx.toggleMuted(), false);
  assert.equal(env.storage.get("insider-alert-sound-muted-v1"), "0");
  assert.ok(Math.abs(sfx.masterGain.gain.value - 0.4) < 0.001);

  env.triggerLifecycle("pagehide");
  assert.equal(sfx.masterGain.gain.value, 0);
  assert.equal(env.getLastContext().state, "suspended");
});

test("SoundFX restores menu music after lifecycle suspension without a test beep", async () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("pointerdown");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sfx.lastCue, "bgm-menu");
  const debug = sfx.getDebugInfo();
  assert.equal(debug.state, "running");
  assert.equal(debug.compressorBypassed, false);
  assert.equal(debug.musicMode, "menu");

  env.triggerLifecycle("pagehide");
  assert.equal(sfx.masterGain.gain.value, 0);
  assert.equal(env.getLastContext().state, "suspended");

  env.triggerGesture("keydown");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(env.getLastContext().state, "running");
  assert.ok(Math.abs(sfx.masterGain.gain.value - 0.4) < 0.001);

  const before = env.getLastContext().oscillators.length;
  sfx.play("correct");
  assert.ok(env.getLastContext().oscillators.length > before);
});

test("SoundFX supports emergencyAlert, modalDucked step suppression, and ambient persistence", () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("click");

  const ctx = env.getLastContext();
  const before = ctx.oscillators.length;
  sfx.play("emergencyAlert");
  assert.equal(ctx.oscillators.length, before + 3);

  sfx.setModalDucked(true);
  const beforeStep = ctx.oscillators.length;
  sfx.play("step");
  assert.equal(ctx.oscillators.length, beforeStep);

  assert.equal(sfx.toggleAmbient(), false);
  assert.equal(env.storage.get("insider-alert-ambient-v1"), "0");
  assert.equal(sfx.toggleAmbient(), true);
  assert.equal(env.storage.get("insider-alert-ambient-v1"), "1");
});

test("BGM modes duck and resume, while footsteps vary by surface and stop in modals", async () => {
  const env = createAudioTestEnv();
  const sfx = new env.SoundFX();
  env.triggerGesture("click");
  await new Promise(resolve => setImmediate(resolve));

  const bus = sfx.bgmBus;
  sfx.setModalDucked(true);
  assert.equal(bus.gain.value, 0.21);
  sfx.setModalDucked(false);
  assert.equal(bus.gain.value, 0.7);

  sfx.setMusicMode("exploration");
  assert.equal(sfx.musicMode, "exploration");
  const ctx = env.getLastContext();
  const before = ctx.oscillators.length;
  sfx.updateFootsteps(true, 0.5, "Server Room", true);
  assert.equal(sfx.lastCue, "step-server");
  assert.equal(ctx.oscillators.length, before + 2);
  const afterStep = ctx.oscillators.length;
  sfx.updateFootsteps(true, 1, "Server Room", false);
  assert.equal(ctx.oscillators.length, afterStep);
  sfx.setMusicMode("none");
  assert.equal(sfx.musicTimer, null);
});
