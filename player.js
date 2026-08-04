import { clamp, lerp } from './utils.js';

export class PlayerCar {
  constructor(game) {
    this.game = game;
    this.width = 30;
    this.height = 58;
    this.x = 0;
    this.y = 0;
    this.speed = 0;
    this.xVel = 0;
    this.maxSpeed = 14;
    this.acceleration = 0.092;
    this.brake = 0.25;
    this.drag = 0.014;
    this.steer = 0;
    this.rotation = 0;
    this.wheelAngle = 0;
    this.engineRev = 0;
    this.lane = 2;
    this.lanePositions = [-128, -64, 0, 64, 128];
    this.dead = false;
    this.smokeTimer = 0;
    this.skidTimer = 0;
    this.flashTimer = 0;
    this.explosionTime = 0;
  }

  reset() {
    this.x = this.lanePositions[2];
    this.y = 0;
    this.speed = 0;
    this.xVel = 0;
    this.steer = 0;
    this.rotation = 0;
    this.wheelAngle = 0;
    this.lane = 2;
    this.dead = false;
    this.smokeTimer = 0;
    this.skidTimer = 0;
    this.flashTimer = 0;
    this.explosionTime = 0;
  }

  update(keys, delta) {
    if (this.dead) return;

    const accelInput = Boolean(keys.w || keys.arrowup);
    const brakeInput = Boolean(keys.s || keys.arrowdown);
    const leftInput = Boolean(keys.a || keys.arrowleft);
    const rightInput = Boolean(keys.d || keys.arrowright);

    if (accelInput) {
      const accelPower = this.acceleration * (1 + this.speed / this.maxSpeed * 0.8);
      this.speed = clamp(this.speed + accelPower * delta * 60, 0, this.maxSpeed);
      if (this.speed > 1) {
        this.game.audio?.playAccelerationSound();
      }
    } else if (brakeInput) {
      this.speed = clamp(this.speed - this.brake * delta * 80, 0, this.maxSpeed);
      if (this.speed > 0.2) this.game.audio?.playBrakeSound();
    } else {
      this.speed = clamp(this.speed - this.drag * delta * 32, 0, this.maxSpeed);
    }
    this.engineRev = lerp(this.engineRev, this.speed / this.maxSpeed, 0.08);
    this.game.audio?.playEngineSound(this.engineRev);

    const steerTarget = (rightInput ? 1 : 0) - (leftInput ? 1 : 0);
    this.steer = lerp(this.steer, steerTarget, 0.12);
    this.rotation = lerp(this.rotation, this.steer * 0.18, 0.12);
    this.wheelAngle = lerp(this.wheelAngle, this.steer * 0.42, 0.14);

    const lateralSpeed = (4 + this.speed * 0.6) * delta * 55;
    this.xVel = clamp(this.xVel + steerTarget * lateralSpeed, -7.2, 7.2);
    this.xVel *= 0.88;
    this.x += this.xVel * delta * 34;

    const roadLimit = this.game.road.roadWidth / 2 - this.width / 2 - 18;
    this.x = clamp(this.x, -roadLimit, roadLimit);
    this.lane = this.lanePositions.reduce((closest, pos, idx) =>
      Math.abs(this.x - pos) < Math.abs(this.x - this.lanePositions[closest]) ? idx : closest,
      2
    );
    this.y -= this.speed * delta * 3.2;

    this.smokeTimer += delta;
    this.skidTimer += delta;

    if (brakeInput && this.speed > 3.2 && this.smokeTimer > 0.04) {
      this.game.spawnSmoke(this.x, this.y + 24, 2);
      this.smokeTimer = 0;
    }

    if (Math.abs(this.xVel) > 4.6 && this.speed > 6 && this.skidTimer > 0.08) {
      this.game.audio?.playSkidSound();
      this.game.spawnSmoke(this.x, this.y + 26, 1, 8);
      this.skidTimer = 0;
    }
  }

  getBounds() {
    const halfW = 15;
    const halfH = 28;
    return { x: this.x - halfW, y: this.y - halfH, w: halfW * 2, h: halfH * 2 };
  }

  draw(ctx, camera) {
    if (this.dead) {
      this.drawExplosion(ctx, camera);
      return;
    }

    const screenX = this.game.width / 2 + this.x * 0.95 + camera.xOffset;
    const screenY = this.game.height * 0.72 + this.y * 0.85 + camera.yOffset;

    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.rotate(this.rotation);
    ctx.scale(0.95, 1);

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4dd0ff';
    ctx.strokeStyle = '#08213d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -28, 28, 56, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0b1630';
    ctx.beginPath();
    ctx.roundRect(-10, -18, 20, 18, 8);
    ctx.fill();

    ctx.fillStyle = '#80eeff';
    ctx.fillRect(-8, -14, 16, 8);

    ctx.fillStyle = '#111';
    ctx.fillRect(-12, -22, 4, 10);
    ctx.fillRect(8, -22, 4, 10);
    ctx.fillRect(-12, 12, 4, 10);
    ctx.fillRect(8, 12, 4, 10);

    ctx.fillStyle = '#d3dae8';
    ctx.fillRect(-10, -24, 2, 6); 
    ctx.fillRect(10, -24, 2, 6);
    ctx.fillRect(-10, 14, 2, 6);
    ctx.fillRect(10, 14, 2, 6);

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-11, -26, 2, 3);
    ctx.fillRect(9, -26, 2, 3);
    if (this.speed < 0.5) {
      ctx.fillStyle = '#ff4e4e';
      ctx.fillRect(-11, 25, 2, 2);
      ctx.fillRect(9, 25, 2, 2);
    } else {
      ctx.fillStyle = '#fef7c0';
      ctx.fillRect(-11, 23, 2, 3);
      ctx.fillRect(9, 23, 2, 3);
    }

    ctx.restore();
  }

  drawExplosion(ctx, camera) {
    const screenX = this.game.width / 2 + this.x * 0.95 + camera.xOffset;
    const screenY = this.game.height * 0.72 + this.y * 0.85 + camera.yOffset;
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.fillStyle = 'rgba(255,120,20,0.8)';
    ctx.beginPath();
    ctx.arc(0, 0, 16 + this.explosionTime * 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    this.explosionTime += 0.045;
  }
}
