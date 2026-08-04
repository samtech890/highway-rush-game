import { PlayerCar } from './player.js';
import { TrafficSystem } from './traffic.js';
import { Road } from './road.js';
import { UIManager } from './ui.js';
import { AudioManager } from './audio.js';
import { createNoiseField, rand, lerp } from './utils.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.difficulty = 1;
    this.score = 0;
    this.distance = 0;
    this.bestScore = Number(localStorage.getItem('neon-drift-best') || 0);
    this.running = false;
    this.paused = false;
    this.started = false;
    this.countdown = 3;
    this.camera = { xOffset: 0, yOffset: 0, zoom: 1 };
    this.keys = {};
    this.particles = [];
    this.smoke = [];
    this.noise = createNoiseField(120);
    this.audio = new AudioManager();
    this.ui = new UIManager(this);
    this.player = new PlayerCar(this);
    this.road = new Road(this);
    this.trafficSystem = new TrafficSystem(this);
    this.lastTime = 0;
    this.shake = 0;
    this.combo = 0;
    this.lastPassTime = 0;
    this.timeOfDay = 'sunset';
    this.muted = false;
    this.loading = true;

    this.resize();
    this.bindEvents();
    this.ui.init();
    this.audio.init();
    this.ui.showLoading();
    this.menuTimer = setTimeout(() => {
      if (!this.started) this.ui.showMenu();
    }, 150);
    this.loop(0);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      this.keys[key] = true;
      if (event.code === 'Space') event.preventDefault();
      if (event.key === 'Escape') this.togglePause();
    });
    window.addEventListener('keyup', (event) => {
      this.keys[event.key.toLowerCase()] = false;
    });
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  startGame() {
    clearTimeout(this.menuTimer);
    this.player.reset();
    this.trafficSystem.reset();
    this.particles = [];
    this.smoke = [];
    this.score = 0;
    this.distance = 0;
    this.difficulty = 1;
    this.running = false;
    this.paused = false;
    this.started = true;
    this.countdown = 3;
    this.shake = 0;
    this.combo = 0;
    this.lastPassTime = 0;
    this.ui.hideOverlay();
    this.ui.updateHud();
    this.startCountdown();
  }

  startCountdown() {
    const tick = () => {
      if (!this.started || this.paused) return;
      if (this.countdown > 0) {
        this.ui.showCountdown(this.countdown);
        this.countdown -= 1;
        setTimeout(tick, 900);
      } else {
        this.running = true;
        this.ui.hideOverlay();
        this.audio.playAccelerationSound();
      }
    };
    tick();
  }

  onTrafficPassed(car) {
    if (!this.running || this.player.dead) return;
    const baseBonus = 12 + Math.floor(this.player.speed * 1.6) + Math.floor(this.difficulty * 1.8);
    const now = performance.now() / 1000;
    if (now - this.lastPassTime < 1.25) {
      this.combo += 1;
    } else {
      this.combo = 1;
    }
    this.lastPassTime = now;
    this.score += baseBonus;

    if (this.combo > 1) {
      const comboBonus = this.combo * 6;
      this.score += comboBonus;
      this.ui.showMessage(`Combo x${this.combo}! +${comboBonus}`);
    } else {
      const messages = ['Great Dodge!', 'Perfect Pass!', 'Smooth Move!', 'Nice Gap!'];
      this.ui.showMessage(messages[Math.floor(Math.random() * messages.length)]);
    }
  }

  setMusicVolume(value) {
    this.audio.setMusicVolume(value);
  }

  setSfxVolume(value) {
    this.audio.setSfxVolume(value);
  }

  togglePause() {
    if (!this.started) return;
    this.paused = !this.paused;
    if (this.paused) {
      this.ui.showPause();
    } else {
      this.ui.hideOverlay();
      this.ui.showMessage('Resume');
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.audio.toggleMute();
    this.ui.showMessage(this.muted ? 'Audio Off' : 'Audio On');
  }

  toggleMusic() {
    this.audio.toggleMusic();
    this.ui.showMessage(this.audio.musicEnabled ? 'Music On' : 'Music Off');
  }

  cycleWeather() {
    const modes = ['day', 'sunset', 'night'];
    const index = modes.indexOf(this.timeOfDay);
    this.timeOfDay = modes[(index + 1) % modes.length];
    this.road.setTheme(this.timeOfDay);
    this.ui.showMessage(`Weather: ${this.timeOfDay}`);
  }

  triggerCrash() {
    if (this.player.dead) return;
    this.player.dead = true;
    this.running = false;
    this.audio.playCrashSound();
    this.shake = 1;
    this.spawnParticles(this.player.x, this.player.y + 6, 28, '#ffb347');
    this.spawnSmoke(this.player.x, this.player.y, 16, 12);
    this.saveBestScore();
    this.ui.showGameOver(Math.floor(this.score), this.bestScore);
  }

  saveBestScore() {
    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
      localStorage.setItem('neon-drift-best', String(this.bestScore));
      this.ui.showMessage('New High Score!');
    }
  }

  spawnSmoke(x, y, count = 2, maxSize = 10) {
    for (let i = 0; i < count; i++) {
      this.smoke.push({ x: x + rand(-6, 6), y: y + rand(0, 6), life: 1, size: rand(4, maxSize) });
    }
  }

  spawnParticles(x, y, count = 6, color = '#fef3c7') {
    for (let i = 0; i < count; i++) {
      this.particles.push({ x, y, vx: rand(-1.6, 1.6), vy: rand(-2.2, 1.2), life: rand(0.6, 1.4), color });
    }
  }

  loop(timestamp) {
    const delta = Math.min(0.032, (timestamp - this.lastTime || 16) / 1000);
    this.lastTime = timestamp;
    this.update(delta);
    this.render();
    requestAnimationFrame((time) => this.loop(time));
  }

  update(delta) {
    if (!this.started) {
      this.ui.updateHud();
      return;
    }

    if (this.paused) {
      return;
    }

    if (this.running) {
      this.player.update(this.keys, delta);
      this.road.update(delta);
      this.trafficSystem.update(delta);
      this.score += delta * 28 + this.player.speed * 1.8;
      this.distance += delta * 44 + this.player.speed * 4.2;
      const targetDifficulty = clamp(1 + this.distance / 900, 1, 8);
      this.difficulty = lerp(this.difficulty, targetDifficulty, 0.03);
      this.camera.xOffset = lerp(this.camera.xOffset, this.player.x * 0.18, 0.08);
      this.camera.yOffset = lerp(this.camera.yOffset, Math.sin(this.distance * 0.01) * 4 - Math.min(this.player.speed * 1.5, 18), 0.12);
      this.camera.zoom = lerp(this.camera.zoom, 1 + this.player.speed * 0.005, 0.06);
      this.audio.updateMusic(this.player.speed / this.player.maxSpeed, this.difficulty);
      this.checkNearMisses();
      this.shake *= 0.88;
      this.updateParticles(delta);
      this.updateSmoke(delta);
      this.ui.updateHud();
      this.ui.updatePauseButton();
    } else {
      this.updateParticles(delta * 0.5);
      this.updateSmoke(delta * 0.5);
      this.ui.updateHud();
      this.ui.updatePauseButton();
    }
  }

  updateParticles(delta) {
    this.particles = this.particles.filter((p) => p.life > 0);
    this.particles.forEach((p) => {
      p.life -= delta;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
    });
  }

  updateSmoke(delta) {
    this.smoke = this.smoke.filter((s) => s.life > 0);
    this.smoke.forEach((s) => {
      s.life -= delta * 0.9;
      s.y -= 0.4;
      s.size *= 0.98;
    });
  }

  checkNearMisses() {
    if (!this.running || this.player.dead) return;
    this.trafficSystem.traffic.forEach((car) => {
      if (car.dead || car.nearMiss) return;
      const dx = Math.abs(car.x - this.player.x);
      const dy = Math.abs(car.y);
      if (dy < 45 && dx < 24 && car.y > -12 && car.y < 88) {
        car.nearMiss = true;
        this.score += 8;
        this.shake = Math.max(this.shake, 0.16);
        this.ui.showMessage('Close Call!');
      }
    });
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.road.draw(this.ctx);

    this.ctx.save();
    if (this.shake > 0.02) {
      this.ctx.translate(rand(-4, 4) * this.shake, rand(-4, 4) * this.shake);
    }

    this.trafficSystem.traffic.forEach((car) => car.draw(this.ctx, this.camera));
    this.player.draw(this.ctx, this.camera);
    this.drawParticles();
    this.drawSmoke();
    this.ctx.restore();
    this.drawUIEffects();
  }

  drawParticles() {
    this.particles.forEach((p) => {
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, 2 + p.life * 1.4, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1;
  }

  drawSmoke() {
    this.smoke.forEach((s) => {
      this.ctx.globalAlpha = Math.max(0, s.life);
      this.ctx.fillStyle = 'rgba(140,140,140,0.75)';
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1;
  }

  drawUIEffects() {
    this.ctx.fillStyle = 'rgba(255,255,255,0.08)';
    this.ctx.fillRect(0, this.height - 140, this.width, 140);
    this.ctx.fillStyle = 'rgba(0,0,0,0.16)';
    this.ctx.fillRect(0, 0, this.width, 80);

    if (this.running && this.player.speed > 5) {
      this.ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      this.ctx.lineWidth = 2;
      const lineCount = 12;
      for (let i = 0; i < lineCount; i++) {
        const x = (i / lineCount) * this.width + ((this.distance * 0.5) % 28);
        const offset = (this.player.speed / this.player.maxSpeed) * 24;
        this.ctx.beginPath();
        this.ctx.moveTo(x, this.height * 0.78 + offset);
        this.ctx.lineTo(x + 18, this.height * 0.91 + offset);
        this.ctx.stroke();
      }
    }

    const vignette = this.ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.width * 0.2,
      this.width / 2,
      this.height / 2,
      this.width * 0.55
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.24)');
    this.ctx.fillStyle = vignette;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

window.addEventListener('load', () => {
  window.game = new Game();
});
