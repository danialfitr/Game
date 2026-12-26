const SOUND_STORAGE_KEY = "insider-alert-sound-muted-v1";
const AMBIENT_STORAGE_KEY = "insider-alert-ambient-v1";

class SoundFX {
  constructor() {
    this.context = null;
    this.compressor = null;
    this.masterGain = null;
    this.bgmBus = null;
    this.sfxBus = null;
    this.uiBus = null;
    this.activeVoices = new Set();
    this.musicVoices = new Set();
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicMode = "menu";
    this.musicEnabled = this.readStoredFlag(AMBIENT_STORAGE_KEY, true);
    this.modalDucked = false;
    this.volume = 0.4;
    this.stepTimer = 0;
    this.lastHoverAt = -Infinity;
    this.lastClickAt = -Infinity;
    this.lastLockedAt = -Infinity;
    this.userGestureActive = false;
    this.lastCue = null;
    this.lastError = null;
    this.compressorBypassed = true;
    this._muted = this.readStoredFlag(SOUND_STORAGE_KEY);

    for (const eventName of ["pointerdown", "keydown", "click"]) {
      document.addEventListener(eventName, () => this.handleUserGesture(), { capture: true });
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.suspendForLifecycle();
    });
    window.addEventListener("pagehide", () => this.suspendForLifecycle());
  }

  get muted() {
    return this._muted;
  }

  set muted(value) {
    this.setMuted(value, false);
  }

  readStoredFlag(key, defaultValue = false) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? defaultValue : value === "1";
    } catch (error) {
      this.recordError("reading audio preferences", error);
      return defaultValue;
    }
  }

  writeStoredFlag(key, value) {
    try {
      localStorage.setItem(key, value ? "1" : "0");
    } catch (error) {
      this.recordError("saving audio preferences", error);
    }
  }

  recordError(operation, error) {
    const message = error && error.message ? error.message : String(error);
    this.lastError = { operation, message };
    console.error("Audio error while " + operation + ".", error);
  }

  getDebugInfo() {
    let storedMuteValue = null;
    try {
      storedMuteValue = localStorage.getItem(SOUND_STORAGE_KEY);
    } catch (error) {
      this.recordError("reading mute state for diagnostics", error);
      storedMuteValue = "unavailable";
    }
    return {
      state: this.context ? this.context.state : "not-created",
      sampleRate: this.context ? this.context.sampleRate : null,
      baseLatency: this.context ? this.context.baseLatency : null,
      currentTime: this.context ? this.context.currentTime : null,
      muted: this.muted,
      soundStorageKey: SOUND_STORAGE_KEY,
      storedMuteValue,
      masterGainValue: this.masterGain ? this.masterGain.gain.value : null,
      bgmBusValue: this.bgmBus ? this.bgmBus.gain.value : null,
      sfxBusValue: this.sfxBus ? this.sfxBus.gain.value : null,
      uiBusValue: this.uiBus ? this.uiBus.gain.value : null,
      musicMode: this.musicMode,
      musicEnabled: this.musicEnabled,
      compressorBypassed: this.compressorBypassed,
      lastCue: this.lastCue,
      errorCaught: this.lastError !== null,
      lastError: this.lastError
    };
  }

  handleUserGesture() {
    if (this.userGestureActive) return;
    this.userGestureActive = true;
    if (!this.muted) this.unlock();
    Promise.resolve().then(() => {
      this.userGestureActive = false;
    });
  }

  unlock() {
    if (!this.userGestureActive || this.muted) return Promise.resolve(false);
    let resumed;
    try {
      if (!this.context) this.createAudioGraph();
      if (!this.context) return Promise.resolve(false);
      this.masterGain.gain.cancelScheduledValues(this.context.currentTime);
      this.masterGain.gain.value = this.getMasterLevel();
      resumed = this.context.state === "suspended"
        ? this.context.resume()
        : Promise.resolve();
    } catch (error) {
      this.recordError("unlocking the audio context", error);
      return Promise.resolve(false);
    }
    return Promise.resolve(resumed).then(() => {
      if (this.context.state === "running") this.startMusic();
      return true;
    }).catch(error => {
      this.recordError("resuming the audio context", error);
      return false;
    });
  }

  createAudioGraph() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const bgmBus = context.createGain();
    const sfxBus = context.createGain();
    const uiBus = context.createGain();
    const compressor = context.createDynamicsCompressor();
    const masterGain = context.createGain();

    compressor.threshold.value = -12;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.18;
    bgmBus.gain.value = this.modalDucked ? 0.21 : 0.7;
    sfxBus.gain.value = 0.9;
    uiBus.gain.value = 0.82;
    masterGain.gain.value = this.getMasterLevel();

    bgmBus.connect(compressor);
    sfxBus.connect(compressor);
    uiBus.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(context.destination);

    this.context = context;
    this.bgmBus = bgmBus;
    this.sfxBus = sfxBus;
    this.uiBus = uiBus;
    this.compressor = compressor;
    this.masterGain = masterGain;
    this.compressorBypassed = false;
  }

  getMasterLevel() {
    return this.muted ? 0 : this.volume;
  }

  setMuted(value, persist = true) {
    this._muted = Boolean(value);
    if (persist) this.writeStoredFlag(SOUND_STORAGE_KEY, this._muted);
    if (!this.context) return;
    const now = this.context.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.value = this.getMasterLevel();
    if (this.muted) {
      this.stopMusic();
      this.stopVoices();
      this.context.suspend().catch(error => {
        this.recordError("suspending audio after mute", error);
      });
    }
  }

  setMusicMode(mode) {
    if (!["menu", "exploration", "none"].includes(mode)) {
      throw new TypeError("Music mode must be menu, exploration, or none.");
    }
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.musicStep = 0;
    if (mode === "none") this.stopMusic();
    else {
      this.stopMusic();
      this.startMusic();
    }
  }

  startMusic() {
    if (!this.context || !this.musicEnabled || this.muted ||
        this.musicMode === "none" || this.musicTimer !== null ||
        this.context.state !== "running") return;
    const menuPattern = [
      [523.25, 0.23, "triangle"], [659.25, 0.2, "sine"],
      [783.99, 0.24, "triangle"], [659.25, 0.2, "sine"],
      [587.33, 0.23, "triangle"], [698.46, 0.2, "sine"],
      [880, 0.24, "triangle"], [698.46, 0.2, "sine"]
    ];
    const explorePattern = [
      [392, 0.25, "triangle"], [493.88, 0.22, "sine"],
      [587.33, 0.25, "triangle"], [493.88, 0.22, "sine"],
      [440, 0.25, "triangle"], [523.25, 0.22, "sine"],
      [659.25, 0.25, "triangle"], [523.25, 0.22, "sine"]
    ];
    const pattern = this.musicMode === "menu" ? menuPattern : explorePattern;
    const [frequency, duration, waveform] = pattern[this.musicStep];
    const level = this.musicMode === "menu" ? 0.11 : 0.065;
    this.lastCue = "bgm-" + this.musicMode;
    this.playTone(
      frequency,
      0,
      duration,
      waveform,
      level,
      this.bgmBus,
      null,
      this.musicVoices,
      true
    );
    if (this.musicStep % 2 === 0) {
      this.playTone(
        frequency / 2,
        0,
        duration * 0.8,
        "sine",
        level * 0.32,
        this.bgmBus,
        null,
        this.musicVoices,
        true
      );
    }
    this.musicStep = (this.musicStep + 1) % pattern.length;
    const beatMs = this.musicMode === "menu" ? 430 : 560;
    this.musicTimer = window.setTimeout(() => {
      this.musicTimer = null;
      this.startMusic();
    }, beatMs);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.stopVoiceSet(this.musicVoices);
  }

  playTone(
    frequency,
    delay,
    duration,
    waveform,
    level,
    output = this.sfxBus,
    bendTo = null,
    voiceSet = this.activeVoices,
    filtered = false
  ) {
    if (!this.context || this.muted || !output) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const filter = filtered ? this.context.createBiquadFilter() : null;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (bendTo) oscillator.frequency.setTargetAtTime(bendTo, start + duration * 0.16, 0.012);
    const peakLevel = Math.max(0.00011, level);
    const attack = Math.min(filtered ? 0.025 : 0.006, duration * 0.25);
    const sustainEnd = start + duration * 0.62;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakLevel, start + attack);
    gain.gain.setValueAtTime(peakLevel, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (filter) {
      filter.type = "lowpass";
      filter.Q.value = 0.7;
      filter.frequency.setValueAtTime(1100, start);
      filter.frequency.linearRampToValueAtTime(
        Math.min(8000, Math.max(2400, frequency * 5)),
        start + Math.min(0.08, duration * 0.3)
      );
      filter.frequency.exponentialRampToValueAtTime(850, start + duration);
      oscillator.connect(filter);
      filter.connect(gain);
    } else {
      oscillator.connect(gain);
    }
    gain.connect(output);
    oscillator.onended = () => {
      this.activeVoices.delete(oscillator);
      this.musicVoices.delete(oscillator);
      oscillator.disconnect();
      gain.disconnect();
      if (filter) filter.disconnect();
    };
    this.activeVoices.add(oscillator);
    voiceSet.add(oscillator);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
  }

  play(kind, options = {}) {
    if (!this.context || this.muted) return;
    if (kind === "step") {
      if (!this.modalDucked) this.playFootstep(options.surface);
      return;
    }
    const cues = {
      uiClick: {
        bus: this.uiBus, level: 0.075,
        notes: [[420, 0, 0.045, "triangle"], [880, 0.025, 0.045, "sine"], [660, 0.055, 0.045, "triangle"]]
      },
      modalToggle: { bus: this.uiBus, level: 0.065, notes: [[520, 0, 0.07, "sine"], [780, 0.045, 0.08, "triangle"]] },
      interact: { bus: this.sfxBus, level: 0.09, notes: [[640, 0, 0.07, "sine"]] },
      evidencePickup: { bus: this.sfxBus, level: 0.1, notes: [[740, 0, 0.075, "triangle"], [988, 0.045, 0.09, "sine"], [1318, 0.09, 0.12, "triangle"]] },
      objectiveComplete: { bus: this.sfxBus, level: 0.105, notes: [[660, 0, 0.09, "triangle"], [880, 0.07, 0.1, "sine"], [1046, 0.15, 0.14, "triangle"]] },
      answerCorrect: { bus: this.sfxBus, level: 0.1, notes: [[660, 0, 0.08, "triangle"], [880, 0.07, 0.1, "sine"]] },
      answerWrong: { bus: this.sfxBus, level: 0.09, notes: [[480, 0, 0.09, "sine"], [330, 0.075, 0.1, "triangle"]] },
      emergencyAlert: { bus: this.sfxBus, level: 0.12, notes: [[590, 0, 0.09, "triangle"], [470, 0.075, 0.09, "sine"], [350, 0.15, 0.11, "triangle"]] },
      missionComplete: { bus: this.sfxBus, level: 0.12, notes: [[660, 0, 0.1, "triangle"], [830, 0.075, 0.1, "sine"], [1046, 0.15, 0.15, "triangle"]] },
      gameVictory: { bus: this.sfxBus, level: 0.13, notes: [[660, 0, 0.12, "triangle"], [830, 0.09, 0.13, "sine"], [1046, 0.18, 0.16, "triangle"], [1318, 0.27, 0.2, "sine"]] },
      purchase: { bus: this.sfxBus, level: 0.11, notes: [[520, 0, 0.06, "sine"], [780, 0.05, 0.07, "triangle"], [1046, 0.11, 0.12, "sine"]] },
      badge: { bus: this.uiBus, level: 0.12, notes: [[784, 0, 0.1, "sine"], [1046, 0.08, 0.12, "triangle"], [1568, 0.18, 0.18, "sine"]] },
      locked: { bus: this.uiBus, level: 0.08, notes: [[300, 0, 0.07, "sine"], [250, 0.055, 0.07, "triangle"], [290, 0.11, 0.06, "sine"]] }
    };
    const aliases = {
      correct: "answerCorrect",
      incorrect: "answerWrong",
      mission: "missionComplete",
      complete: "gameVictory"
    };
    const cueName = aliases[kind] || kind;
    const cue = cues[cueName];
    if (!cue) return;
    this.lastCue = kind;
    this.playSequence(cue.notes, cue.level, cue.bus);
  }

  playSequence(notes, level, output = this.sfxBus) {
    for (const [frequency, delay, duration, waveform] of notes) {
      this.playTone(frequency, delay, duration, waveform, level, output);
    }
  }

  playButtonHover() {
    const now = performance.now();
    if (now - this.lastHoverAt < 110) return;
    this.lastHoverAt = now;
    if (!this.context || this.muted) return;
    this.lastCue = "button-hover";
    this.playTone(620, 0, 0.045, "triangle", 0.065, this.uiBus, 920);
  }

  playButtonClick() {
    const now = performance.now();
    if (now - this.lastClickAt < 65) return;
    this.lastClickAt = now;
    this.play("uiClick");
  }

  playLockedButton() {
    const now = performance.now();
    if (now - this.lastLockedAt < 90) return;
    this.lastLockedAt = now;
    this.play("locked");
  }

  playVoiceBlip(pitch = 420) {
    if (!this.context || this.muted) return;
    this.lastCue = "voice-blip";
    this.playTone(pitch, 0, 0.034, "triangle", 0.035, this.uiBus, pitch * 1.08);
  }

  playAlertAlarm() {
    this.play("emergencyAlert");
  }

  playFootstep(surface = "office") {
    if (!this.context || this.muted || this.modalDucked) return;
    const serverRoom = String(surface).toLowerCase().includes("server");
    const jitter = 0.94 + Math.random() * 0.12;
    const notes = serverRoom
      ? [[185, 0, 0.055, "sine", 0.16], [510, 0.018, 0.035, "triangle", 0.075]]
      : [[265, 0, 0.05, "sine", 0.13], [710, 0.015, 0.03, "triangle", 0.065]];
    this.lastCue = serverRoom ? "step-server" : "step-office";
    for (const [frequency, delay, duration, waveform, level] of notes) {
      this.playTone(
        frequency * jitter,
        delay,
        duration,
        waveform,
        level * jitter,
        this.sfxBus
      );
    }
  }

  setModalDucked(ducked) {
    const next = Boolean(ducked);
    if (this.modalDucked === next) return;
    this.modalDucked = next;
    if (this.bgmBus && this.context) {
      this.bgmBus.gain.setTargetAtTime(
        next ? 0.21 : 0.7,
        this.context.currentTime,
        0.08
      );
    }
  }

  toggleAmbient() {
    this.musicEnabled = !this.musicEnabled;
    this.writeStoredFlag(AMBIENT_STORAGE_KEY, this.musicEnabled);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
    return this.musicEnabled;
  }

  stopVoiceSet(voices) {
    for (const oscillator of voices) {
      oscillator.stop();
    }
    voices.clear();
  }

  stopVoices() {
    this.stopVoiceSet(this.activeVoices);
    this.musicVoices.clear();
  }

  suspendForLifecycle() {
    this.stopMusic();
    this.stopVoices();
    if (!this.context) return;
    this.masterGain.gain.cancelScheduledValues(this.context.currentTime);
    this.masterGain.gain.value = 0;
    this.context.suspend().catch(error => {
      this.recordError("suspending audio while the application was hidden", error);
    });
  }

  toggleMuted(fromUserGesture = false) {
    const wasGestureActive = this.userGestureActive;
    if (fromUserGesture) this.userGestureActive = true;
    this.setMuted(!this.muted);
    if (fromUserGesture && !this.muted) this.unlock();
    this.userGestureActive = wasGestureActive;
    return this.muted;
  }

  setVolume(volume) {
    if (!Number.isFinite(volume)) {
      throw new TypeError("Sound volume must be a finite number.");
    }
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.context) {
      this.masterGain.gain.cancelScheduledValues(this.context.currentTime);
      this.masterGain.gain.value = this.getMasterLevel();
    }
  }

  updateFootsteps(moving, deltaSeconds, surface = "office", enabled = true) {
    if (!moving || !enabled || this.modalDucked) {
      this.stepTimer = 0;
      return;
    }
    this.stepTimer += deltaSeconds;
    const interval = String(surface).toLowerCase().includes("server") ? 0.46 : 0.38;
    if (this.stepTimer >= interval) {
      this.stepTimer %= interval;
      this.playFootstep(surface);
    }
  }
}
