/**
 * Neon Particle System
 */
class Particle {
  constructor(x, y, color, type = 'spark') {
    this.x = x;
    this.y = y;
    this.color = color; // e.g. '#00f0ff' or 'rgb(255, 0, 127)'
    this.type = type; // 'spark', 'ring', 'dust'
    
    this.alpha = 1;
    this.decay = Math.random() * 0.03 + 0.015;
    
    if (type === 'spark') {
      // Linear moving sparks
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 3 + 1.5;
      this.friction = 0.96;
      this.gravity = 0.05;
    } else if (type === 'laser-trail') {
      // Streamers that follow escape direction
      this.vx = 0;
      this.vy = 0;
      this.size = Math.random() * 4 + 2;
      this.decay = Math.random() * 0.05 + 0.03;
      this.friction = 1;
      this.gravity = 0;
    } else { // 'ring' or shockwave
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 5 + 4;
      this.friction = 0.92;
      this.gravity = 0;
    }
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    this.vx *= this.friction;
    this.vy *= this.friction;
    
    this.vy += this.gravity;
    
    this.alpha -= this.decay;
    if (this.alpha < 0) this.alpha = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    
    // Add neon glow filter
    ctx.shadowBlur = this.type === 'spark' ? 6 : 12;
    ctx.shadowColor = this.color;

    if (this.type === 'spark') {
      // Draw as a small stretching line based on velocity
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - this.vx * 2, this.y - this.vy * 2);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.size;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else if (this.type === 'laser-trail') {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Draw standard glowing circles for shockwaves
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

const ParticleSystem = {
  particles: [],

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  },

  draw(ctx) {
    // Screen composition for vibrant overlay color mixing
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const p of this.particles) {
      p.draw(ctx);
    }
    ctx.restore();
  },

  /**
   * Spawn a jet stream of particles behind an escaping arrow
   */
  spawnEscapeJet(x, y, dir, color) {
    let angleBase = 0;
    if (dir === 'U') angleBase = Math.PI / 2;       // Point down
    else if (dir === 'D') angleBase = -Math.PI / 2; // Point up
    else if (dir === 'L') angleBase = 0;             // Point right
    else if (dir === 'R') angleBase = Math.PI;       // Point left

    // Spawn 10 particles flying backward from direction of movement
    for (let i = 0; i < 8; i++) {
      const p = new Particle(x, y, color, 'laser-trail');
      const angle = angleBase + (Math.random() - 0.5) * 0.4;
      const speed = Math.random() * 8 + 4;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.friction = 0.95;
      this.particles.push(p);
    }
  },

  /**
   * Spawn a burst of neon sparks at the escape point
   */
  spawnSuccessBurst(x, y, color) {
    for (let i = 0; i < 20; i++) {
      const p = new Particle(x, y, color, 'spark');
      // Higher speeds for escape success
      p.vx *= 1.8;
      p.vy *= 1.8;
      this.particles.push(p);
    }
  },

  /**
   * Spawn shockwave rings and red sparks at the collision coordinate
   */
  spawnCollisionBurst(x, y, color = '#ff007f') {
    // Spawns red hot sparks
    for (let i = 0; i < 25; i++) {
      const p = new Particle(x, y, color, 'spark');
      p.gravity = 0.08;
      this.particles.push(p);
    }
    
    // Spawns expanding dust shockwave
    for (let i = 0; i < 6; i++) {
      const p = new Particle(x, y, color, 'ring');
      p.size = Math.random() * 6 + 3;
      p.decay = 0.04;
      this.particles.push(p);
    }
  },

  clear() {
    this.particles = [];
  }
};
