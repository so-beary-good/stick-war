// A single stick figure soldier, drawn to match each unit's design.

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
    const s = this.type.scale || 1;
    ctx.scale(s, s);

    if (this.state === 'dead') {
      // Fall over
      const fall = Math.min(this.deathTimer * 3, 1);
      ctx.rotate(this.direction * fall * Math.PI / 2);
      ctx.globalAlpha = Math.max(0, 1 - this.deathTimer * 0.5);
    }

    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const dir = this.direction;
    const fighting = this.state === 'fighting';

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

    // Front arm
    const armSwing = this.state === 'marching' ? Math.sin(this.walkPhase) * 6 : 0;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(dir * 8 + armSwing, -10);
    ctx.stroke();

    this.drawGear(ctx, dir, fighting);

    ctx.restore();

    // Health bar
    if (this.state !== 'dead' && this.health < this.maxHealth) {
      const barWidth = 30 * s;
      const barX = this.x - barWidth / 2;
      const barY = this.y - 58 * s;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX - 1, barY - 1, barWidth + 2, 6);
      ctx.fillStyle = this.team === 'player' ? '#4caf50' : '#f44336';
      ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), 4);
    }
  }

  drawGear(ctx, dir, fighting) {
    const swing = fighting ? Math.sin(this.attackTimer * 20) * 0.5 : 0;
    switch (this.type.key) {
      case 'spearmen': {
        // Roman helmet with red plume
        ctx.strokeStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(0, -38, 7, Math.PI, 0);
        ctx.stroke();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -45);
        ctx.quadraticCurveTo(-dir * 8, -52, -dir * 15, -46);
        ctx.stroke();
        ctx.lineWidth = 3;
        // Shield
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(dir * 9, -16, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Spear
        ctx.strokeStyle = '#4b5563';
        ctx.beginPath();
        if (fighting) {
          ctx.moveTo(dir * 4, -20);
          ctx.lineTo(dir * 48, -20 + swing * 10);
        } else {
          ctx.moveTo(-dir * 8, 10);
          ctx.lineTo(-dir * 8, -50);
        }
        ctx.stroke();
        break;
      }
      case 'magikill': {
        // Pointed hat with blue tip
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.moveTo(-9, -43);
        ctx.lineTo(9, -43);
        ctx.lineTo(-dir * 4, -68);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-dir * 4, -68, 3, 0, Math.PI * 2);
        ctx.fill();
        // Staff with glowing orb
        ctx.strokeStyle = '#a16207';
        ctx.beginPath();
        ctx.moveTo(dir * 10, 15);
        ctx.lineTo(dir * 10, -40);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(dir * 10, -44, fighting ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'giant': {
        // Horned helmet
        ctx.strokeStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(0, -38, 7, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -42);
        ctx.lineTo(-12, -52);
        ctx.moveTo(6, -42);
        ctx.lineTo(12, -52);
        ctx.stroke();
        // Glowing eyes
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(dir * 2, -38, 1.5, 0, Math.PI * 2);
        ctx.arc(dir * 5, -38, 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Flaming sword
        ctx.save();
        ctx.translate(dir * 4, -22);
        ctx.rotate(dir * (-0.5 + swing));
        ctx.strokeStyle = '#9ca3af';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dir * 25, 0);
        ctx.stroke();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dir * 8, -3);
        ctx.quadraticCurveTo(dir * 16, -10, dir * 26, -4);
        ctx.stroke();
        ctx.restore();
        break;
      }
      default: {
        // Swordmen: plain sword
        ctx.strokeStyle = '#9ca3af';
        if (fighting) {
          ctx.save();
          ctx.translate(dir * 4, -22);
          ctx.rotate(dir * (-0.5 + swing));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(dir * 25, 0);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -22);
          ctx.lineTo(-dir * 6, -12);
          ctx.lineTo(-dir * 6, -32);
          ctx.stroke();
        }
      }
    }
  }
}
