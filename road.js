import { rand } from './utils.js';

export class Road {
  constructor(game) {
    this.game = game;
    this.lanes = 5;
    this.roadWidth = 360;
    this.roadOffset = 0;
    this.grassOffset = 0;
    this.markingOffset = 0;
    this.theme = 'sunset';
    this.clouds = Array.from({ length: 8 }, () => ({
      x: Math.random() * 900,
      y: Math.random() * 220,
      size: rand(40, 90),
      speed: rand(0.01, 0.03),
    }));
    this.trees = Array.from({ length: 24 }, () => ({
      x: rand(-280, 280),
      y: rand(-600, 600),
      size: rand(30, 56),
    }));
    this.signs = Array.from({ length: 8 }, () => ({ x: rand(-220, 220), y: rand(-700, 700), scale: rand(0.8, 1.2) }));
    this.streetLights = Array.from({ length: 12 }, () => ({ x: rand(-220, 220), y: rand(-700, 700) }));
  }

  setTheme(theme) {
    this.theme = theme;
  }

  update(delta) {
    this.roadOffset += delta * 360;
    this.grassOffset += delta * 22;
    this.markingOffset += delta * 260;
    this.clouds.forEach((cloud) => {
      cloud.x += cloud.speed * delta * 60;
      if (cloud.x > 900) cloud.x = -180;
    });
  }

  draw(ctx) {
    const { width, height } = this.game;
    const roadTop = height * 0.08;
    const roadHeight = height * 0.92;

    let skyTop = '#4da3ff';
    let skyMid = '#0a1733';
    let skyBottom = '#03050d';
    let sunColor = 'rgba(255,232,165,0.85)';
    let sunX = width * 0.8;
    let sunY = height * 0.15;

    if (this.theme === 'sunset') {
      skyTop = '#ff9761';
      skyMid = '#2d234c';
      skyBottom = '#070611';
      sunColor = 'rgba(255,187,95,0.9)';
      sunX = width * 0.78;
      sunY = height * 0.16;
    } else if (this.theme === 'night') {
      skyTop = '#07111d';
      skyMid = '#030611';
      skyBottom = '#000';
      sunColor = 'rgba(226,240,255,0.85)';
      sunX = width * 0.78;
      sunY = height * 0.18;
    }

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, skyTop);
    sky.addColorStop(0.62, skyMid);
    sky.addColorStop(1, skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    this.clouds.forEach((cloud) => {
      const x = cloud.x;
      const y = cloud.y;
      ctx.beginPath();
      ctx.arc(x, y, cloud.size * 0.4, 0, Math.PI * 2);
      ctx.arc(x + 24, y - 12, cloud.size * 0.3, 0, Math.PI * 2);
      ctx.arc(x + 48, y, cloud.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#1e7d3d';
    ctx.fillRect(0, roadTop, width, roadHeight);
    ctx.fillStyle = '#2d9a4b';
    ctx.fillRect(0, roadTop + 24, width, roadHeight - 24);

    this.trees.forEach((tree) => {
      const x = width / 2 + tree.x + (tree.x < 0 ? -80 : 80);
      const y = (tree.y + this.grassOffset * 0.1) % (height + 220) - 120;
      ctx.fillStyle = '#173f2a';
      ctx.beginPath();
      ctx.arc(x, y, tree.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3e8f46';
      ctx.beginPath();
      ctx.arc(x, y - 8, tree.size * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });

    this.signs.forEach((sign) => {
      const x = width / 2 + sign.x + (sign.x < 0 ? -90 : 90);
      const y = (sign.y + this.grassOffset * 0.18) % (height + 220) - 120;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x, y, 12 * sign.scale, 28 * sign.scale);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 3, y + 4, 6 * sign.scale, 8 * sign.scale);
    });

    this.streetLights.forEach((light) => {
      const x = width / 2 + light.x + (light.x < 0 ? -90 : 90);
      const y = (light.y + this.grassOffset * 0.2) % (height + 220) - 120;
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(x, y, 6, 38);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(x - 3, y + 4, 12, 6);
    });

    ctx.strokeStyle = '#d4dce9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width * 0.18, roadTop);
    ctx.lineTo(width * 0.18, height);
    ctx.moveTo(width * 0.82, roadTop);
    ctx.lineTo(width * 0.82, height);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.fillRect(width / 2 - this.roadWidth / 2, roadTop, this.roadWidth, roadHeight);
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(width / 2 - this.roadWidth / 2 - 44, roadTop, 44, roadHeight);
    ctx.fillRect(width / 2 + this.roadWidth / 2, roadTop, 44, roadHeight);

    ctx.strokeStyle = '#f5f7ff';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 28]);
    for (let i = 1; i < this.lanes; i++) {
      const laneX = width / 2 - this.roadWidth / 2 + (this.roadWidth / this.lanes) * i;
      ctx.beginPath();
      ctx.moveTo(laneX, roadTop + (this.markingOffset % 60));
      ctx.lineTo(laneX, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width / 2, roadTop + (this.markingOffset % 60));
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    const glow = ctx.createLinearGradient(0, roadTop, 0, height);
    glow.addColorStop(0, 'rgba(255,255,255,0.05)');
    glow.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = glow;
    ctx.fillRect(width / 2 - this.roadWidth / 2, roadTop, this.roadWidth, roadHeight);
  }
}
