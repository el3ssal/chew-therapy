class AudioEngine {
  constructor() {
    this.volume = 0.7;
    this.muted = false;
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {}
    }
  }

  ensureResumed() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  play(dataUrl) {
    if (this.muted) return;
    this.init();
    this.ensureResumed();

    if (dataUrl === 'default') {
      this._playBeep();
      return;
    }

    try {
      const audio = new Audio(dataUrl);
      audio.volume = this.volume;
      audio.play().catch(() => {});
    } catch (e) {
      this._playBeep();
    }
  }

  _playBeep() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 800;
    gain.gain.setValueAtTime(this.volume * 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

window.AudioEngine = AudioEngine;
