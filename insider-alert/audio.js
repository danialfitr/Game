class SoundFX {
  constructor() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.context = AudioContextClass ? new AudioContextClass() : null;
    this.stepTimer = 0;
    this.muted = false;
    this.volume = 0.4;
    this.musicTimer = null;
    this.musicNote = 0;
  }

  unlock() {
    if (this.context && this.context.state === "suspended") {
      this.context.resume()
        .then(() => this.startMusic())
        .catch(error => console.warn("Audio could not be started.", error));
    } else {
      this.startMusic();
    }
  }

  startMusic() {
    if (!this.context || this.muted || this.musicTimer !== null) return;
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 392, 349.23];
    const playNote = () => {
      this.musicTimer = null;
      if (this.muted || this.context.state !== "running") return;
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(notes[this.musicNote], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.012 * this.volume, now + 0.35);
      gain.gain.setValueAtTime(0.012 * this.volume, now + 0.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + 1.75);
      this.musicNote = (this.musicNote + 1) % notes.length;
      this.musicTimer = window.setTimeout(playNote, 1900);
    };
    playNote();
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  play(kind) {
    if (!this.context || this.muted) return;
    this.unlock();
    const settings = {
      interact: [640, 0.07, "sine"],
      correct: [880, 0.14, "triangle"],
      incorrect: [190, 0.16, "square"],
      mission: [740, 0.2, "triangle"],
      step: [115, 0.025, "square"],
      complete: [1040, 0.28, "sine"]
    }[kind];
    if (!settings) return;
    const [frequency, duration, waveform] = settings;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (kind === "mission" || kind === "complete") {
      oscillator.frequency.setValueAtTime(frequency * 1.25, now + duration * 0.45);
    }
    gain.gain.setValueAtTime((kind === "step" ? 0.018 : 0.07) * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  playVoiceBlip(pitch = 420) {
    if (!this.context || this.muted) return;
    this.unlock();
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.08, now + 0.028);
    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(now);
    osc.stop(now + 0.034);
  }

  playAlertAlarm() {
    if (!this.context || this.muted) return;
    this.unlock();
    const now = this.context.currentTime;
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.24;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, start);
      osc.frequency.setValueAtTime(340, start + 0.11);
      gain.gain.setValueAtTime(0.055, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    }
  }

  toggleMuted() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    else this.startMusic();
    return this.muted;
  }

  setVolume(volume) {
    if (!Number.isFinite(volume)) {
      throw new TypeError("Sound volume must be a finite number.");
    }
    this.volume = Math.max(0, Math.min(1, volume));
  }

  updateFootsteps(moving, deltaSeconds) {
    if (!moving) {
      this.stepTimer = 0;
      return;
    }
    this.stepTimer += deltaSeconds;
    if (this.stepTimer >= 0.42) {
      this.stepTimer = 0;
      this.play("step");
    }
  }
}
