// The battlefield: owns units, spawning, combat resolution, win condition.

import { StickUnit } from './unit.js?v=2';
import { UNIT_TYPES } from './units.js?v=2';

export class Battlefield {
  constructor(width, height, difficulty) {
    this.width = width;
    this.height = height;
    this.groundY = height * 0.8;
    this.units = [];
    this.gold = 100;
    this.playerBase = 20;
    this.enemyBase = width - 20;
    this.difficulty = difficulty;
    this.enemySpawnTimer = difficulty.spawnMin;
    this.gameOver = false;
    this.winner = null;
  }

  spawnUnit(type, team) {
    const x = team === 'player' ? this.playerBase + 40 : this.enemyBase - 40;
    const unit = new StickUnit(type, x, this.groundY, team);
    if (team === 'enemy') {
      const d = this.difficulty;
      unit.maxHealth = Math.round(unit.maxHealth * d.enemyHealthMul);
      unit.health = unit.maxHealth;
      unit.type = { ...unit.type, damage: Math.round(unit.type.damage * d.enemyDamageMul) };
    }
    this.units.push(unit);
    return unit;
  }

  trainPlayerUnit(type) {
    if (this.gold < type.cost || this.gameOver) return false;
    this.gold -= type.cost;
    this.spawnUnit(type, 'player');
    return true;
  }

  update(dt) {
    if (this.gameOver) return;

    // Passive gold income
    this.gold += dt * this.difficulty.goldRate;

    // Enemy AI: spawn a random unit every few seconds
    this.enemySpawnTimer -= dt;
    if (this.enemySpawnTimer <= 0) {
      const types = Object.values(UNIT_TYPES);
      const type = types[Math.floor(Math.random() * types.length)];
      if (type) this.spawnUnit(type, 'enemy');
      const d = this.difficulty;
      this.enemySpawnTimer = d.spawnMin + Math.random() * (d.spawnMax - d.spawnMin);
    }

    // Find nearest enemy for each unit
    for (const unit of this.units) {
      if (!unit.isAlive) {
        unit.update(dt, null);
        continue;
      }
      let nearest = null;
      let nearestDist = Infinity;
      for (const other of this.units) {
        if (other === unit || !other.isAlive || other.team === unit.team) continue;
        const dist = Math.abs(other.x - unit.x);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = other;
        }
      }
      unit.update(dt, nearest);
    }

    // Remove long-dead units
    this.units = this.units.filter(u => !(u.state === 'dead' && u.deathTimer > 2));

    // Win condition: enemy base reached
    const playerReached = this.units.some(
      u => u.isAlive && u.team === 'player' && u.x >= this.enemyBase
    );
    const enemyReached = this.units.some(
      u => u.isAlive && u.team === 'enemy' && u.x <= this.playerBase
    );
    if (playerReached) {
      this.gameOver = true;
      this.winner = 'player';
    } else if (enemyReached) {
      this.gameOver = true;
      this.winner = 'enemy';
    }
  }

  draw(ctx) {
    // Base flags
    this.drawBase(ctx, this.playerBase, '#4caf50');
    this.drawBase(ctx, this.enemyBase, '#f44336');

    for (const unit of this.units) {
      unit.draw(ctx);
    }
  }

  drawBase(ctx, x, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, this.groundY);
    ctx.lineTo(x, this.groundY - 60);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, this.groundY - 60);
    ctx.lineTo(x + 25, this.groundY - 50);
    ctx.lineTo(x, this.groundY - 40);
    ctx.fill();
  }
}
