export class AudioManager {
  constructor() {
    this.enabled = true;
    this.musicEnabled = true;
    this.volume = 0.35;
    this.musicVolume = 0.06;
    this.sfxVolume = 0.1;
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.masterGain = null;
    this.musicOsc = null;
  }

  init() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.musicOsc = this.ctx.createOscillator();
      this.musicOsc.type = 'sine';
      this.musicOsc.frequency.value = 220;
      this.musicOsc.connect(this.musicGain);
      this.musicOsc.start();

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.02;
      this.engineGain.connect(this.sfxGain);
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'square';
      this.engineOsc.frequency.value = 120;
      this.engineOsc.connect(this.engineGain);
      this.engineOsc.start();
    } catch (error) {
      this.enabled = false;
    }
  }

  toggleMute() {
    this.enabled = !this.enabled;
    if (this.masterGain) this.masterGain.gain.value = this.enabled ? this.volume : 0;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicGain) this.musicGain.gain.value = this.musicEnabled ? this.musicVolume : 0;
  }

  setMusicVolume(value) {
    this.musicVolume = value;
    if (this.musicGain && this.musicEnabled) this.musicGain.gain.value = value;
  }

  setSfxVolume(value) {
    this.sfxVolume = value;
    if (this.sfxGain) this.sfxGain.gain.value = value;
  }

  updateMusic(speedLevel, difficulty) {
    if (!this.enabled || !this.ctx || !this.musicEnabled || !this.musicOsc) return;
    const targetFreq = 180 + speedLevel * 120 + difficulty * 3;
    this.musicOsc.frequency.value = targetFreq;
  }

  playEngineSound(level) {
    if (!this.enabled || !this.ctx || !this.engineOsc) return;
    const frequency = 120 + Math.max(0, Math.min(1, level)) * 170;
    this.engineOsc.frequency.value = frequency;
    if (this.engineGain) this.engineGain.gain.value = 0.008 + Math.max(0, Math.min(1, level)) * 0.024;
  }

  playAccelerationSound() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(340, this.ctx.currentTime + 0.12);
    gain.gain.value = 0.03;
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.16);
  }

  playBrakeSound() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 140;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
  }

  playSkidSound() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 220;
    gain.gain.value = 0.02;
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
  }

  playCrashSound() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 120;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);
  }
}
