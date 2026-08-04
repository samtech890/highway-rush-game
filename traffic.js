import { clamp, rand, randomChoice } from './utils.js';

const lanePositions = [-128, -64, 0, 64, 128];
const trafficTypes = [
  { name: 'sports', width: 26, height: 48 },
  { name: 'sedan', width: 28, height: 54 },
  { name: 'suv', width: 32, height: 58 },
  { name: 'truck', width: 36, height: 66 },
  { name: 'bus', width: 38, height: 70 },
  { name: 'van', width: 34, height: 60 },
];

export class TrafficCar {
  constructor(game, lane, speed, type, color, startY = -180 - Math.random() * 140) {
    this.game = game;
    this.lane = lane;
    this.speed = speed;
    this.type = type;
    this.color = color;
    this.width = type.width;
    this.height = type.height;
    this.x = lanePositions[lane];
    this.y = startY;
    this.dead = false;
    this.scored = false;
  }

  update(delta) {
    this.y += this.speed * delta * 3.2;
    if (!this.scored && this.y > 80) {
      this.scored = true;
      this.game.onTrafficPassed(this);
    }
    if (this.y > 420) {
      this.dead = true;
    }
  }

  getBounds() {
    return { x: this.x - this.width / 2, y: this.y - this.height / 2, w: this.width, h: this.height };
  }

  draw(ctx, camera) {
    const screenX = this.game.width / 2 + this.x * 0.95 + camera.xOffset;
    const screenY = this.game.height * 0.72 + this.y * 0.85 + camera.yOffset;

    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(0.95, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.color;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    const wide = this.type.name === 'truck' || this.type.name === 'bus' || this.type.name === 'van';
    const bodyW = wide ? 24 : 18;
    const bodyH = this.type.name === 'bus' ? 68 : this.type.name === 'truck' ? 62 : 52;
    ctx.beginPath();
    ctx.roundRect(-bodyW, -bodyH / 2, bodyW * 2, bodyH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-bodyW + 5, -bodyH / 2 + 8, bodyW * 2 - 10, bodyH - 20, 6);
    ctx.fill();

    ctx.fillStyle = '#111';
    ctx.fillRect(-bodyW + 3, -bodyH / 2 + 5, 4, 10);
    ctx.fillRect(bodyW - 7, -bodyH / 2 + 5, 4, 10);
    ctx.fillRect(-bodyW + 3, bodyH / 2 - 15, 4, 10);
    ctx.fillRect(bodyW - 7, bodyH / 2 - 15, 4, 10);

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-bodyW + 2, -bodyH / 2 + 2, 2, 3);
    ctx.fillRect(bodyW - 4, -bodyH / 2 + 2, 2, 3);

    ctx.fillStyle = 'rgba(255,255,210,0.85)';
    ctx.fillRect(-bodyW + 4, -bodyH / 2 + 10, 4, 6);
    ctx.fillRect(bodyW - 8, -bodyH / 2 + 10, 4, 6);

    ctx.fillStyle = 'rgba(255,80,80,0.85)';
    ctx.fillRect(-bodyW + 4, bodyH / 2 - 14, 4, 6);
    ctx.fillRect(bodyW - 8, bodyH / 2 - 14, 4, 6);

    ctx.restore();
  }
}

export class TrafficSystem {
  constructor(game) {
    this.game = game;
    this.traffic = [];
    this.timer = 0;
  }

  reset() {
    this.traffic = [];
    this.timer = 0;
  }

  update(delta) {
    this.timer += delta;
    const spawnInterval = clamp(rand(0.6, 1.1) - this.game.difficulty * 0.05, 0.36, 1.2);
    const maxTraffic = Math.min(16, 6 + Math.floor(this.game.difficulty * 1.4));
    if (this.timer > spawnInterval && this.traffic.length < maxTraffic) {
      this.spawnTraffic();
      this.timer = 0;
    }
    this.traffic = this.traffic.filter((car) => !car.dead);
    this.traffic.forEach((car) => car.update(delta));
    this.checkCollisions();
  }

  spawnTraffic() {
    const lanes = [0, 1, 2, 3, 4];
    const openLanes = lanes.filter((lane) =>
      !this.traffic.some((car) => car.lane === lane && car.y > -180 && car.y < 120)
    );
    const availableLanes = lanes.filter((lane) =>
      !this.traffic.some((car) => car.lane === lane && car.y > -220 && car.y < 100)
    );

    if (openLanes.length <= 1 || availableLanes.length <= 1) {
      return;
    }

    const candidateLanes = availableLanes.filter((lane) => {
      const tooClose = this.traffic.some(
        (car) => car.lane === lane && car.y > -200 && car.y < -40
      );
      if (tooClose) return false;

      const leftBlocked = lane > 0 && this.traffic.some(
        (car) => car.lane === lane - 1 && car.y > -120 && car.y < 80
      );
      const rightBlocked = lane < 4 && this.traffic.some(
        (car) => car.lane === lane + 1 && car.y > -120 && car.y < 80
      );
      return !(leftBlocked && rightBlocked);
    });

    const lanesToUse = candidateLanes.length ? candidateLanes : availableLanes;
    if (lanesToUse.length <= 1) {
      return;
    }

    const openPreference = openLanes.filter((lane) => lanesToUse.includes(lane));
    const lane = randomChoice(openPreference.length > 1 ? openPreference : lanesToUse);
    const type = randomChoice(trafficTypes);
    const colors = ['#ff5f57', '#7b5cff', '#2dd4bf', '#facc15', '#f97316', '#38bdf8', '#a855f7'];
    const color = randomChoice(colors);
    let speed = rand(4.0 + this.game.difficulty * 0.45, 6.5 + this.game.difficulty * 0.7);
    if (type.name === 'truck' || type.name === 'bus') {
      speed *= 0.82;
    }
    const startY = -180 - rand(0, 80);
    this.traffic.push(new TrafficCar(this.game, lane, speed, type, color, startY));
  }

  checkCollisions() {
    const player = this.game.player;
    if (player.dead) return;
    this.traffic.forEach((car) => {
      if (car.dead) return;
      const playerBounds = player.getBounds();
      const carBounds = car.getBounds();
      const hit = playerBounds.x < carBounds.x + carBounds.w && playerBounds.x + playerBounds.w > carBounds.x && playerBounds.y < carBounds.y + carBounds.h && playerBounds.y + playerBounds.h > carBounds.y;
      if (hit) {
        car.dead = true;
        this.game.triggerCrash();
      }
    });
  }
}
