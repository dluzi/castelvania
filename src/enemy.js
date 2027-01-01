(function () {
  "use strict";

  const stats = {
    skeleton: { w: 30, h: 46, hp: 2, speed: 48 },
    bat: { w: 30, h: 24, hp: 1, speed: 70 },
    ghost: { w: 34, h: 40, hp: 3, speed: 64 },
    wraith: { w: 38, h: 40, hp: 4, speed: 58 },
    wolf: { w: 46, h: 28, hp: 3, speed: 68 },
    zombie: { w: 32, h: 46, hp: 3, speed: 35 },
    armoredZombie: { w: 42, h: 50, hp: 6, speed: 31 },
    knight: { w: 58, h: 76, hp: 12, speed: 56, windup: 0.56, recovery: 1.25 },
    hydra: { w: 78, h: 70, hp: 14, speed: 34, windup: 0.7, recovery: 1.45 },
    king: { w: 62, h: 80, hp: 16, speed: 43, windup: 0.72, recovery: 1.35 },
    frostwolf: { w: 80, h: 52, hp: 11, speed: 80, windup: 0.52, recovery: 1.15 },
    specter: { w: 54, h: 68, hp: 10, speed: 66, windup: 0.65, recovery: 1.25 },
    lantern: { w: 64, h: 72, hp: 15, speed: 49, reach: 84, windup: 0.78, recovery: 1.12 },
    crystal: { w: 70, h: 80, hp: 17, speed: 31, reach: 92, windup: 0.85, recovery: 1.2 },
    captain: { w: 66, h: 76, hp: 18, speed: 62, reach: 110, windup: 0.62, recovery: 1.3 },
    astronomer: { w: 68, h: 78, hp: 20, speed: 53, reach: 100, windup: 0.72, recovery: 1.03 },
    year2026: { w: 104, h: 112, hp: 24, speed: 40, reach: 74 }
  };
  const clockPatterns = [
    { windup: 0.92, recovery: 1.18, speed: 185, spread: [0] },
    { windup: 0.78, recovery: 0.95, speed: 211, spread: [-0.2, 0.2] },
    { windup: 0.68, recovery: 0.74, speed: 236, spread: [-0.31, 0, 0.31] }
  ];
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

  class Enemy {
    constructor(spawn) {
      this.type = spawn.type;
      this.boss = Boolean(spawn.boss);
      this.stats = stats[this.type] || stats.skeleton;
      this.legacy = this.type === "skeleton" || this.type === "bat";
      this.x = spawn.x;
      this.w = this.stats.w;
      this.h = this.type === "zombie" ? 6 : this.stats.h;
      this.y = this.legacy ? spawn.y : spawn.y - this.h;
      this.startY = this.y;
      this.floor = this.legacy ? this.y + this.h : spawn.y;
      this.minX = spawn.minX;
      this.maxX = spawn.maxX;
      this.vx = this.stats.speed;
      this.maxHealth = this.stats.hp;
      this.health = this.maxHealth;
      this.alive = true;
      this.flashTime = 0;
      this.frozen = 0;
      this.time = this.legacy ? Math.random() * 10 : 0;
      this.facing = 1;
      this.phase = this.type === "zombie" ? "buried" : "move";
      this.timer = this.boss ? 0.9 : 0;
      this.dashTime = 0;
      if (this.type === "year2026") {
        this.clockVolley = [];
        this.announcedPhase = 0;
      }
    }

    get bossPhase() {
      return 1 + Number(this.health <= this.maxHealth * 2 / 3) + Number(this.health <= this.maxHealth / 3);
    }

    update(dt, hero, shoot, onPhase) {
      if (!this.alive) return;
      this.flashTime = Math.max(0, this.flashTime - dt);
      const chilled = Math.min(dt, this.frozen);
      this.frozen = Math.max(0, this.frozen - dt);
      dt -= chilled * (this.boss ? 0.55 : 1);
      if (dt <= 0) return;

      this.time += dt;
      this.timer = Math.max(0, this.timer - dt);
      if (this.boss && this.type === "year2026") this.updateClock(dt, hero, shoot, onPhase);
      else if (this.boss && this.stats.windup) this.updateBoss(dt, hero, shoot);
      else if (this.type === "ghost") this.updateGhost(dt, hero);
      else if (this.type === "wraith") this.updateWraith(dt, hero);
      else if (this.type === "wolf") this.updateWolf(dt, hero);
      else if (this.type === "zombie" || this.type === "armoredZombie") this.updateZombie(dt, hero);
      else {
        this.patrol(dt);
        if (this.type === "bat") this.y = this.startY + Math.sin(this.time * 3) * 22;
      }
    }

    patrol(dt) {
      this.x += this.vx * dt;
      if (this.x <= this.minX) this.vx = Math.abs(this.vx);
      if (this.x + this.w >= this.maxX) this.vx = -Math.abs(this.vx);
      this.x = clamp(this.x, this.minX, this.maxX - this.w);
      this.facing = this.vx >= 0 ? 1 : -1;
    }

    moveX(dt, speed) {
      this.vx = speed * this.facing;
      this.x = clamp(this.x + this.vx * dt, this.minX, this.maxX - this.w);
    }

    distanceX(hero) {
      return hero.x + (hero.w || 0) / 2 - (this.x + this.w / 2);
    }

    closeTo(hero, xRange, yRange) {
      return hero && Math.abs(this.distanceX(hero)) < xRange &&
        Math.abs(hero.y + (hero.h || 0) / 2 - (this.y + this.h / 2)) < yRange;
    }

    face(dx) {
      if (dx !== 0) this.facing = Math.sign(dx);
    }

    floatToward(dt, targetY, speed) {
      this.y += clamp(targetY - this.y, -speed * dt, speed * dt);
    }

    updateGhost(dt, hero) {
      const bob = Math.sin(this.time * 5) * 6;
      if (!this.closeTo(hero, 220, 185)) {
        this.patrol(dt);
        this.floatToward(dt, this.startY + bob, 52);
        return;
      }
      const dx = this.distanceX(hero);
      this.face(dx);
      this.moveX(dt, Math.min(this.stats.speed, Math.abs(dx) / dt));
      this.floatToward(dt, hero.y + ((hero.h || 0) - this.h) / 2 + bob, 76);
    }

    updateWraith(dt, hero) {
      if (this.phase === "windup") {
        if (!this.timer) this.startDash(0.44);
      } else if (this.phase === "dash") {
        this.moveX(dt, 280);
        if (!this.timer) {
          this.phase = "move";
          this.timer = 1.1;
        }
      } else if (!this.timer && this.closeTo(hero, 185, 42)) {
        this.face(this.distanceX(hero));
        this.phase = "windup";
        this.timer = 0.48;
      } else this.updateGhost(dt, hero);
    }

    updateWolf(dt, hero) {
      if (this.phase === "windup") {
        if (!this.timer) this.startDash(0.42);
      } else if (this.phase === "dash") this.updateDash(dt, 260, 19, 0.72);
      else if (this.timer === 0 && this.closeTo(hero, 152, 55)) {
        this.face(this.distanceX(hero));
        this.phase = "windup";
        this.timer = 0.36;
      } else if (!this.timer) this.patrol(dt);
    }

    updateZombie(dt, hero) {
      if (this.phase === "buried" && this.closeTo(hero, 126, 90)) this.phase = "rise";
      if (this.phase === "rise") {
        this.h = Math.min(this.stats.h, this.h + dt * 55);
        this.y = this.floor - this.h;
        if (this.h === this.stats.h) this.phase = "move";
      } else if (this.phase === "move") {
        if (this.closeTo(hero, 175, 80)) {
          const dx = this.distanceX(hero);
          this.face(dx);
          this.moveX(dt, Math.min(this.stats.speed, Math.abs(dx) / dt));
        } else this.patrol(dt);
      }
    }

    startDash(duration) {
      this.phase = "dash";
      this.timer = this.dashTime = duration;
    }

    updateDash(dt, speed, lift, recovery) {
      this.moveX(dt, speed);
      this.y = this.startY - Math.sin(Math.PI * this.timer / this.dashTime) * lift;
      if (!this.timer) {
        this.phase = "move";
        this.timer = recovery;
      }
    }

    updateBoss(dt, hero, shoot) {
      if (this.phase === "dash") {
        const wolf = this.type === "frostwolf";
        const captain = this.type === "captain";
        this.updateDash(dt, wolf ? 330 : captain ? 272 : 230, wolf ? 26 : captain ? 12 : 0, this.stats.recovery);
        if (wolf && this.phase === "move" && shoot) {
          const center = this.x + this.w / 2;
          shoot(center + this.w / 2, this.floor - 14, 205, 0);
          shoot(center - this.w / 2, this.floor - 14, -205, 0);
        }
        return;
      }
      if (!this.closeTo(hero, 500, 250)) return;
      if (this.phase === "windup") {
        if (!this.timer) this.bossAttack(hero, shoot);
        return;
      }

      const dx = this.distanceX(hero);
      this.face(dx);
      if (this.type === "specter" || this.type === "astronomer") {
        const top = this.type === "specter" ? clamp(hero.y - 26, this.startY - 65, this.startY) : this.startY - 26;
        this.floatToward(dt, top + Math.sin(this.time * 4) * 8, 40);
      }
      const ranged = this.type === "hydra" || this.type === "king";
      const reach = this.stats.reach ?? (ranged ? 135 : 54);
      if (Math.abs(dx) > reach) this.moveX(dt, this.stats.speed);
      if (!this.timer) {
        this.phase = "windup";
        this.timer = this.stats.windup;
      }
    }

    updateClock(dt, hero, shoot, onPhase) {
      if (!this.closeTo(hero, 485, 245)) return;
      const tier = this.bossPhase;
      if (tier > this.announcedPhase) {
        this.announcedPhase = tier;
        onPhase?.(tier);
      }

      const pattern = clockPatterns[tier - 1];
      const center = this.x + this.w / 2;
      if (this.phase === "windup") {
        if (this.timer) return;
        if (shoot) {
          for (const { dx, dy, angle, speed } of this.clockVolley) {
            shoot(center + dx, this.floor + dy, Math.cos(angle) * speed, Math.sin(angle) * speed);
          }
        }
        this.clockVolley = [];
        this.phase = "move";
        this.timer = pattern.recovery;
        return;
      }

      const dx = this.distanceX(hero);
      this.face(dx);
      if (Math.abs(dx) > this.stats.reach) this.moveX(dt, this.stats.speed + (tier - 1) * 10);
      if (this.timer) return;

      this.phase = "windup";
      this.timer = this.clockWindup = pattern.windup;
      const dialY = -66;
      const targetX = this.distanceX(hero);
      const targetY = hero.y + (hero.h || 0) / 2 - (this.floor + dialY);
      this.clockAim = Math.atan2(targetY, targetX);
      this.clockVolley = pattern.spread.map(offset => {
        const angle = this.clockAim + offset;
        return { dx: Math.cos(angle) * 35, dy: dialY + Math.sin(angle) * 35, angle, speed: pattern.speed };
      });
      // The lit feet warn of the low, horizontal shots in the last two phases.
      if (tier >= 2) this.clockVolley.push({
        dx: this.facing * 43, dy: -13, angle: this.facing > 0 ? 0 : Math.PI, speed: pattern.speed
      });
      if (tier === 3) this.clockVolley.push({
        dx: -this.facing * 43, dy: -13, angle: this.facing > 0 ? Math.PI : 0, speed: pattern.speed
      });
    }

    bossAttack(hero, shoot) {
      this.phase = "move";
      this.timer = this.stats.recovery;
      const facing = this.facing;
      const x = this.x + this.w / 2 + facing * this.w * 0.36;
      const y = this.y + this.h * 0.48;
      const fire = (ox, oy, angle, speed) => {
        if (shoot) shoot(ox, oy, Math.cos(angle) * speed, Math.sin(angle) * speed);
      };
      const aim = Math.atan2(hero.y + (hero.h || 0) / 2 - y, hero.x + (hero.w || 0) / 2 - x);
      const forward = facing > 0 ? 0 : Math.PI;

      switch (this.type) {
        case "knight":
          fire(x, this.floor - 15, forward, 215);
          this.startDash(0.32);
          break;
        case "hydra":
          fire(x - facing * 12, y - 20, aim - 0.23, 158);
          fire(x, y - 9, aim, 175);
          fire(x + facing * 5, y + 4, aim + 0.23, 158);
          break;
        case "king":
          fire(x, this.floor - 16, forward, 190);
          fire(x, y - 12, aim, 172);
          fire(x, this.floor - 16, forward + Math.PI, 150);
          break;
        case "frostwolf":
          this.startDash(0.43);
          break;
        case "specter":
          fire(x, y, aim - 0.15, 160);
          fire(x, y, aim + 0.15, 160);
          this.facing = -Math.sign(this.distanceX(hero) || facing);
          this.moveX(1, 52);
          break;
        case "lantern":
          fire(x, this.floor - 29, forward, 162);
          fire(x, this.floor - 29, forward - facing * 0.43, 185);
          fire(x, this.floor - 29, forward + Math.PI, 120);
          break;
        case "crystal":
          for (const offset of [-0.44, -0.22, 0, 0.22, 0.44]) {
            fire(x, y, aim + offset, offset === 0 ? 220 : 175);
          }
          break;
        case "captain":
          fire(x, this.floor - 12, forward, 239);
          fire(x, this.floor - 57, forward, 154);
          this.startDash(0.37);
          break;
        case "astronomer": {
          const targetX = hero.x + (hero.w || 0) / 2;
          const targetY = hero.y + (hero.h || 0) / 2;
          for (const side of [-1, 1]) {
            const starX = this.x + this.w * (0.5 + side * 0.36);
            const starY = this.y + 9;
            fire(starX, starY, Math.atan2(targetY - starY, targetX - starX), 214);
          }
          fire(x, y + 12, aim, 153);
          break;
        }
      }
    }

    hit(damage = 1) {
      if (!this.alive) return;
      this.health = Math.max(0, this.health - damage);
      this.flashTime = 0.12;
      this.alive = this.health > 0;
    }

    draw(ctx, cameraX) {
      if (!this.alive) return;
      if (!this.legacy) {
        window.Monsters.draw(ctx, this, cameraX);
        return;
      }
      const bat = this.type === "bat";
      const sprite = bat ? window.Sprites.drawBat : window.Sprites.drawSkeleton;
      const frame = Math.floor(this.time * (bat ? 19 : 10));
      sprite(ctx, this.x - cameraX, this.y, this.facing, this.flashTime > 0, frame);
    }
  }

  window.Enemy = Enemy;
})();
