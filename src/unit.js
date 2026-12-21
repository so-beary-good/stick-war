// A single stick figure soldier.

export class StickUnit {
  constructor(type, x, y, team) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.team = team; // 'player' (right-facing) or 'enemy' (left-facing)
    this.health = type.health;
    this.maxHealth = type.health;
    this.direction = team === 'player' ? 1 : -1;
    this.attackTimer = 0;
    this.state = 'marching'; // marching | fighting | dead
    this.deathTimer = 0;
    this.walkPhase = Math.random() * Math.PI * 2;
  }

  get isAlive() {
    return this.state !== 'dead';
  }

  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) {
      this.health = 0;
      this.state = 'dead';
    }
  }

  update(dt, target) {
    if (this.state === 'dead') {
      this.deathTimer += dt;
      return;
    }

    this.attackTimer -= dt;

    if (target && target.isAlive) {
      const dx = target.x - this.x;
      const dist = Math.abs(dx);
      // Face the target
      this.direction = dx >= 0 ? 1 : -1;

      if (dist <= this.type.range) {
        // In range: attack
        this.state = 'fighting';
        if (this.attackTimer <= 0) {
          target.takeDamage(this.type.damage);
          this.attackTimer = this.type.attackCooldown;
        }
      } else {
        // Out of range: close in
        this.state = 'marching';
        this.x += this.direction * this.type.speed * dt;
        this.walkPhase += dt * 10;
      }
    } else {
      // No target: march forward
      this.state = 'marching';
      this.x += this.direction * this.type.speed * dt;
      this.walkPhase += dt * 10;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.state === 'dead') {
      // Fall over
      const fall = Math.min(this.deathTimer * 3, 1);
      ctx.rotate(this.direction * fall * Math.PI / 2);
      ctx.globalAlpha = Math.max(0, 1 - this.deathTimer * 0.5);
    }

    ctx.strokeStyle = this.type.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const dir = this.direction;

    // Body
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 0);
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(0, -38, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Legs
    const legSwing = this.state === 'marching' ? Math.sin(this.walkPhase) * 8 : 0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6 + legSwing, 20);
    ctx.moveTo(0, 0);
    ctx.lineTo(6 - legSwing, 20);
    ctx.stroke();

    // Arms + weapon
    if (this.state === 'fighting') {
      // Weapon swing
      const swing = Math.sin(this.attackTimer * 20) * 0.5;
      ctx.save();
      ctx.translate(dir * 4, -22);
      ctx.rotate(dir * (-0.5 + swing));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dir * 25, 0);
      ctx.stroke();
      ctx.restore();
    } else {
      // Marching arms
      const armSwing = Math.sin(this.walkPhase) * 6;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(dir * 8 + armSwing, -10);
      ctx.stroke();
      // Weapon held back
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(-dir * 6, -12);
      ctx.lineTo(-dir * 6, -32);
      ctx.stroke();
    }

    ctx.restore();

    // Health bar
    if (this.state !== 'dead' && this.health < this.maxHealth) {
      const barWidth = 30;
      const barX = this.x - barWidth / 2;
      const barY = this.y - 55;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX - 1, barY - 1, barWidth + 2, 6);
      ctx.fillStyle = this.team === 'player' ? '#4caf50' : '#f44336';
      ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), 4);
    }
  }
}
