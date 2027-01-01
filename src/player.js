(function () {
  "use strict";

  class Player {
    constructor(hero = Heroes[0]) {
      this.hero = hero;
      this.x = 72;
      this.y = 420;
      this.w = 32;
      this.h = 48;
      this.vx = 0;
      this.vy = 0;
      this.grounded = false;
      this.facing = 1;
      this.health = 5;
      this.maxHealth = 5;
      this.invulnerable = 0;
      this.attackTime = 0;
      this.attackCooldown = 0;
      this.attackBuffered = false;
      this.walkTime = 0;
      this.pose = "idle";
      this.poseTime = 0;
      this.jumpHeld = false;
      this.jumpBuffer = 0;
      this.swing = 0;
    }

    update(dt, keys, platforms) {
      const move = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
      const targetSpeed = move * 210;
      const acceleration = this.grounded ? 1500 : 850;
      this.vx += Math.max(-acceleration * dt, Math.min(targetSpeed - this.vx, acceleration * dt));
      if (!move && this.grounded) this.vx *= Math.pow(0.001, dt);
      if (move) {
        this.facing = move;
        this.walkTime += dt;
      }

      const jumpPressed = keys.Space || keys.ArrowUp || keys.KeyW;
      if (jumpPressed && !this.jumpHeld) this.jumpBuffer = 0.1;
      if (this.jumpBuffer > 0 && this.grounded) {
        this.vy = -640;
        this.grounded = false;
        this.jumpBuffer = 0;
      }
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      this.jumpHeld = jumpPressed;
      if (!jumpPressed && this.vy < -190) this.vy = -190;

      if ((keys.KeyJ || this.attackBuffered) && this.attackCooldown <= 0) {
        this.swing++;
        this.attackTime = 0.18;
        this.attackCooldown = 0.34;
      }
      this.attackBuffered = false;

      this.vy = Math.min(this.vy + 1350 * dt, 750);
      window.Collision.moveAndCollide(this, platforms, dt);
      this.x = Math.max(0, Math.min(this.x, window.Level.WORLD_WIDTH - this.w));
      this.invulnerable = Math.max(0, this.invulnerable - dt);
      this.attackTime = Math.max(0, this.attackTime - dt);
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      let pose = "idle";
      if (Math.abs(this.vx) > 15) pose = "run";
      if (!this.grounded) pose = this.vy < 0 ? "jump" : "fall";
      if (this.attackTime > 0) pose = "attack";
      if (this.invulnerable > 0.98) pose = "hurt";
      this.poseTime = this.pose === pose ? this.poseTime + dt : 0;
      this.pose = pose;
    }

    attackBox() {
      if (this.attackTime <= 0) return null;
      return {
        x: this.facing > 0 ? this.x + this.w - 4 : this.x - 38,
        y: this.y + 13,
        w: 42,
        h: 23,
      };
    }

    takeDamage(fromX) {
      if (this.invulnerable > 0) return false;
      this.health -= 1;
      this.invulnerable = 1.15;
      this.vx = this.x < fromX ? -280 : 280;
      this.vy = -260;
      return true;
    }

    draw(ctx, cameraX, waveForm, time) {
      if (this.invulnerable > 0 && Math.floor(this.invulnerable * 14) % 2 === 0) return;
      window.Sprites.drawHero(ctx, this, cameraX, waveForm, time);
    }
  }

  window.Player = Player;
})();
