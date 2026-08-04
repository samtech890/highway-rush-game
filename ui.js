export class UIManager {
  constructor(game) {
    this.game = game;
    this.overlay = document.getElementById('overlay');
    this.overlayTitle = document.getElementById('overlayTitle');
    this.overlaySubtitle = document.getElementById('overlaySubtitle');
    this.playBtn = document.getElementById('playBtn');
    this.restartBtn = document.getElementById('restartBtn');
    this.settingsBtn = document.getElementById('settingsBtn');
    this.highScoreBtn = document.getElementById('highScoreBtn');
    this.instructionsBtn = document.getElementById('instructionsBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.restartBtnHud = document.getElementById('restartBtnHud');
    this.muteBtn = document.getElementById('muteBtn');
    this.musicBtn = document.getElementById('musicBtn');
    this.musicVolumeSlider = document.getElementById('musicVolume');
    this.sfxVolumeSlider = document.getElementById('sfxVolume');
    this.messageBox = document.getElementById('messageBox');
    this.countdownText = document.getElementById('countdownText');
    this.scoreValue = document.getElementById('scoreValue');
    this.distanceValue = document.getElementById('distanceValue');
    this.speedValue = document.getElementById('speedValue');
    this.bestValue = document.getElementById('bestValue');
  }

  init() {
    this.playBtn.addEventListener('click', () => this.game.startGame());
    this.restartBtn.addEventListener('click', () => this.game.startGame());
    this.restartBtnHud.addEventListener('click', () => this.game.startGame());
    this.pauseBtn.addEventListener('click', () => this.game.togglePause());
    this.muteBtn.addEventListener('click', () => this.game.toggleMute());
    this.musicBtn.addEventListener('click', () => this.game.toggleMusic());
    this.musicVolumeSlider.addEventListener('input', (event) => {
      this.game.setMusicVolume(parseFloat(event.target.value));
      this.showMessage(`Music ${Math.round(event.target.value * 100)}%`);
    });
    this.sfxVolumeSlider.addEventListener('input', (event) => {
      this.game.setSfxVolume(parseFloat(event.target.value));
      this.showMessage(`SFX ${Math.round(event.target.value * 100)}%`);
    });
    this.highScoreBtn.addEventListener('click', () => this.showMessage('Best score: ' + this.game.bestScore));
    this.instructionsBtn.addEventListener('click', () => this.showMessage('Controls: W/S/A/D or arrows. Avoid traffic and keep moving!'));
    this.settingsBtn.addEventListener('click', () => this.game.cycleWeather());
  }

  showLoading() {
    this.overlay.classList.add('active');
    this.overlayTitle.textContent = 'Neon Drift';
    this.overlaySubtitle.textContent = 'Loading your highway race…';
    this.playBtn.textContent = '▶ Play Game';
    this.restartBtn.classList.add('hidden');
  }

  showMenu() {
    this.overlay.classList.add('active');
    this.overlayTitle.textContent = 'Neon Drift';
    this.overlaySubtitle.textContent = 'A polished arcade highway racer with responsive controls and immersive traffic.';
    this.playBtn.textContent = '▶ Play Game';
    this.restartBtn.classList.add('hidden');
  }

  showPause() {
    this.overlay.classList.add('active');
    this.overlayTitle.textContent = 'Paused';
    this.overlaySubtitle.textContent = 'Take a breather and resume when ready.';
    this.playBtn.textContent = '▶ Resume';
    this.restartBtn.classList.remove('hidden');
  }

  showGameOver(score, best) {
    this.overlay.classList.add('active');
    this.overlayTitle.textContent = 'Game Over';
    this.overlaySubtitle.textContent = `Score: ${score} • Best: ${best}`;
    this.playBtn.textContent = '▶ Restart';
    this.restartBtn.classList.remove('hidden');
  }

  hideOverlay() {
    this.overlay.classList.remove('active');
  }

  showMessage(text) {
    this.messageBox.textContent = text;
    this.messageBox.classList.remove('hidden');
    clearTimeout(this.messageTimer);
    this.messageTimer = setTimeout(() => this.messageBox.classList.add('hidden'), 1800);
  }

  showCountdown(value) {
    this.countdownText.classList.remove('hidden');
    this.countdownText.textContent = value;
    setTimeout(() => {
      this.countdownText.classList.add('hidden');
    }, 900);
  }

  updatePauseButton() {
    this.pauseBtn.textContent = this.game.paused ? 'Resume' : 'Pause';
  }

  updateHud() {
    this.scoreValue.textContent = Math.floor(this.game.score);
    this.distanceValue.textContent = Math.floor(this.game.distance) + ' m';
    this.speedValue.textContent = Math.max(0, Math.floor(this.game.player.speed * 18));
    this.bestValue.textContent = this.game.bestScore;
  }
}
