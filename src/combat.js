(function () {
  "use strict";

  const weapons = [
    { type: "dagger", name: "Pugnale", speed: 590, damage: 2, delay: 0.25 },
    { type: "axe", name: "Ascia", speed: 345, lift: 360, damage: 3, delay: 0.5 },
    { type: "boomerang", name: "Boomerang", speed: 425, damage: 2, delay: 0.65 },
    { type: "bomb", name: "Bomba", speed: 290, lift: 245, damage: 4, delay: 0.75 }
  ];
  const spells = [
    { type: "fire", name: "Fuoco", speed: 410, damage: 2, cost: 25, delay: 0.55 },
    { type: "ice", name: "Ghiaccio", speed: 490, damage: 2, cost: 20, delay: 0.5 },
    { type: "wave", name: "Onda energetica", speed: 530, damage: 2, cost: 25, delay: 0.65 }
  ];
  const sparks = {
    fire: ["#fff885", "#ff7327", "#eb3644"],
    ice: ["#f3ffff", "#aceaff", "#4998ff"],
    wave: ["#f4ffff", "#60e7ff", "#4075ff"],
    orb: ["#ff69be", "#902466"]
  };
  const { rect, glow } = window.Sprites;
  const waveBlastTime = 0.95;
  const waveBlastRadius = 208;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  class Combat {
    constructor() {
      this.shots = [];
      this.bursts = [];
      this.waveRelease = 0;
      this.weapon = 0;
      this.spell = 0;
      this.ammo = 0;
      this.mana = 0;
      this.charges = new Map();
      this.pickups = [];
      this.throwDelay = 0;
      this.castDelay = 0;
      this.crates = [200, 950, 1550, 2110, 2410].map(x => ({ x, y: 450, w: 30, h: 30 }));
    }

    get weaponName() { return weapons[this.weapon].name; }
    get spellName() { return spells[this.spell].name; }
    get waveForm() {
      if (this.waveRelease > 0) return "release";
      const charge = this.charges.get("KeyL");
      return charge?.item.type === "wave" && this.mana >= charge.item.cost ? "charge" : false;
    }

    input(code, game) {
      if (code === "KeyQ") this.weapon = (this.weapon + 1) % weapons.length;
      if (code === "KeyE") this.spell = (this.spell + 1) % spells.length;
      if (code === "KeyK") this.charges.set(code, { time: 0, item: weapons[this.weapon] });
      if (code === "KeyL") this.charges.set(code, { time: 0, item: spells[this.spell] });
    }

    release(code, game) {
      const charge = this.charges.get(code);
      if (!charge) return;
      this.charges.delete(code);
      const magic = code === "KeyL";
      const { item, time } = charge;
      if (magic) {
        if (this.castDelay > 0 || this.mana < item.cost) return;
        this.castDelay = item.delay;
        this.mana -= item.cost;
      } else {
        if (this.throwDelay > 0 || !this.ammo) return;
        this.throwDelay = item.delay;
        this.ammo--;
      }
      const hero = game.player;
      const power = Math.min(1, time + 0.000001);
      const wave = item.type === "wave";
      const height = wave ? 14 + Math.round(46 * power) : 14;
      const width = wave ? 22 + Math.round(114 * power) : 14;
      if (wave) {
        this.waveRelease = power === 1 ? 0.6 : 0.22;
        if (power === 1) game.effects.shake = 10;
      }
      this.shots.push({
        ...item, x: hero.x + 16 + hero.facing * Math.max(14, width / 2) - width / 2,
        y: hero.y + 25 - height / 2, w: width, h: height,
        vx: hero.facing * item.speed * (1 + power * 0.2), vy: -(item.lift || 0),
        damage: wave && power === 1 ? 9 : item.damage + Math.floor(item.damage * power),
        power, age: 0, hits: new Set()
      });
      game.audio.effect(item.type);
    }

    hostile(x, y, vx, vy) {
      this.shots.push({ type: "orb", x: x - 7, y: y - 7, w: 14, h: 14, vx, vy, age: 0 });
    }

    breakCrate(game, crate) {
      crate.broken = true;
      this.drop("ammo", crate.x + 11, crate.y + 11, 5);
      this.drop("mana", crate.x - 10, crate.y + 11, 25);
      game.audio.effect("bones");
      game.effects.burst(crate.x + 15, crate.y, ["#dda262", "#85422b"], 17, 110);
    }

    drop(type, x, y, amount) {
      this.pickups.push({ type, x, y, w: 14, h: 16, amount });
    }

    update(dt, game) {
      this.castDelay = Math.max(0, this.castDelay - dt);
      this.waveRelease = Math.max(0, this.waveRelease - dt);
      this.throwDelay = Math.max(0, this.throwDelay - dt);
      for (const charge of this.charges.values()) charge.time = Math.min(1, charge.time + dt);
      for (const burst of this.bursts) burst.life -= dt;
      this.bursts = this.bursts.filter(burst => burst.life > 0);
      const blade = game.player.attackBox();
      for (const crate of this.crates) {
        if (!crate.broken && blade && Collision.overlaps(crate, blade)) this.breakCrate(game, crate);
      }
      this.shots = this.shots.filter(shot => this.advance(shot, dt, game));
      this.pickups = this.pickups.filter(item => {
        if (!Collision.overlaps(item, game.player)) return true;
        if (item.type === "mana" && this.mana >= 100) return true;
        if (item.type === "mana") this.mana = Math.min(100, this.mana + item.amount);
        else this.ammo += item.amount;
        game.audio.effect("pickup");
        game.effects.burst(item.x + 7, item.y + 8, item.type === "mana" ? sparks.ice : ["#ffcd78"], 12, 90);
        return false;
      });
    }

    advance(shot, dt, game) {
      const hero = game.player;
      const type = shot.type;
 	  shot.age += dt;
      if (type === "boomerang" && shot.age >= 0.6) {
        if (!shot.returning) {
          shot.returning = true;
          shot.hits.clear();
        }
        const dx = hero.x + 9 - shot.x;
        const dy = hero.y + 18 - shot.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 20) return false;
        shot.vx = dx / distance * 510;
        shot.vy = dy / distance * 510;
      }
      if (shot.lift) shot.vy += dt * 870;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      if (shot.age > 3 || shot.y > 550) return false;
      if (type === "orb") {
        if (!Collision.overlaps(shot, hero)) return true;
        game.damage(shot.x);
        return false;
      }
      if (type === "wave" && shot.power === 1) {
        for (const crate of this.crates) {
          if (crate.broken || !Collision.overlaps(crate, shot)) continue;
          this.waveImpact(shot, game, crate.x + crate.w / 2, crate.y + crate.h / 2);
          this.breakCrate(game, crate);
        }
        for (const enemy of game.enemies) {
          if (!enemy.alive || shot.hits.has(enemy) || !Collision.overlaps(shot, enemy)) continue;
          shot.hits.add(enemy);
          game.strike(enemy, shot.damage);
          this.waveImpact(shot, game, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2);
        }
        return shot.age < 0.75;
      }
      const crate = this.crates.find(c => !c.broken && Collision.overlaps(c, shot));
      if (crate) this.breakCrate(game, crate);
      const target = game.enemies.find(enemy => enemy.alive && !shot.hits.has(enemy) &&
        Collision.overlaps(shot, enemy));
      const wall = type !== "boomerang" && game.stage.platforms.some(p => Collision.overlaps(shot, p));
      if (!target && !wall && !crate) return true;
      if (type === "bomb") {
        game.audio.effect("explosion");
        game.effects.shake = 5;
        game.effects.burst(shot.x, shot.y, sparks.fire, 45, 230);
        for (const enemy of game.enemies) {
          if (Math.hypot(enemy.x + enemy.w / 2 - shot.x, enemy.y + enemy.h / 2 - shot.y) < 104 + 30 * shot.power) {
            game.strike(enemy, shot.damage);
          }
        }
      } else if (target) {
        shot.hits.add(target);
        if (type === "fire" && !(target.burn > 0)) target.burn = 1.5;
        if (type === "ice") target.frozen = 2 + shot.power;
        game.strike(target, shot.damage);
      }
      if (sparks[type]) game.effects.burst(shot.x, shot.y, sparks[type], 24, 155);
      return type === "boomerang";
    }

    waveImpact(shot, game, x, y) {
      this.bursts.push({ x, y, radius: waveBlastRadius, life: waveBlastTime });
      if (!shot.impactSound) {
        shot.impactSound = true;
        game.audio.effect("explosion");
      }
      game.effects.burst(x, y, sparks.wave, 44, 310);
      game.effects.shake = Math.max(game.effects.shake, 10);
    }

    drawWaveBlast(ctx, camera, burst) {
      const x = burst.x - camera;
      const { y, radius } = burst;
      if (x < -radius || x > ctx.canvas.width + radius) return;
      const progress = 1 - burst.life / waveBlastTime;
      const fade = 1 - progress;
      const reduced = reducedMotion.matches;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = fade * (reduced ? 0.5 : 0.9);
      glow(ctx, 0, 0, radius * (0.5 + progress * 0.4), "#29a7ffb5");

      for (let ring = 0; ring < (reduced ? 1 : 3); ring++) {
        const phase = progress - ring * 0.12;
        if (phase <= 0) continue;
        const reach = radius * (1 - (1 - phase) ** 3);
        ctx.globalAlpha = fade * (reduced ? 0.4 : 0.82 - ring * 0.19);
        ctx.strokeStyle = sparks.wave[ring];
        ctx.lineWidth = 2 + 9 * fade;
        ctx.beginPath();
        ctx.ellipse(0, 0, reach, reach * (0.76 + ring * 0.1), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reduced) {
        ctx.globalAlpha = Math.max(0, 1 - progress * 3);
        glow(ctx, 0, 0, 64 + progress * 88, "#e8ffff");
        for (let i = 0; i < 20; i++) {
          const angle = i * 2.39996 + burst.x * 0.011;
          const reach = radius * (0.35 + i % 5 * 0.13) * Math.sqrt(progress);
          ctx.save();
          ctx.rotate(angle);
          ctx.globalAlpha = fade * (0.5 + i % 4 * 0.13);
          const length = 8 + (i % 6) * 8;
          rect(ctx, reach - length, -2, length, 4, sparks.wave[i % 3]);
          rect(ctx, reach - 7, -1, 7, 2, "#f4ffff");
          ctx.restore();
        }
      }
      ctx.restore();
    }

    draw(ctx, camera, time) {
      for (const burst of this.bursts) this.drawWaveBlast(ctx, camera, burst);
      for (const item of this.pickups) {
        const x = item.x - camera;
        if (x < -24 || x > 984) continue;
        const y = item.y + Math.round(Math.cos(time * 5 + item.x) * 3);
        const mana = item.type === "mana";
        glow(ctx, x + 7, y + 8, 24, mana ? "#408cff88" : "#f8b64388");
        rect(ctx, x + 2, y + 2, 10, 13, "#1b182e");
        rect(ctx, x + 3, y + 5, 8, 8, mana ? "#578bff" : "#aa6845");
        rect(ctx, x + 4, y + 7, 2, 4, mana ? "#dcf8ff" : "#ffe4a9");
        rect(ctx, x + 4, y, 6, 3, mana ? "#fff0bd" : "#d89453");
        if (!mana) rect(ctx, x + 7, y + 5, 2, 9, "#d8c5a7");
      }
      for (const crate of this.crates) {
        if (crate.broken) continue;
        const x = crate.x - camera;
        rect(ctx, x, 450, 30, 30, "#3b1d25");
        rect(ctx, x + 2, 452, 26, 25, "#955038");
        for (let i = 0; i < 6; i++) {
          rect(ctx, x + 3 + 4 * i, 454 + 4 * i, 4, 4, "#edb776");
          rect(ctx, x + 3 + 4 * i, 474 - 4 * i, 4, 4, "#edb776");
        }
        for (const y of [451, 476]) rect(ctx, x, y, 30, 3, "#d58f59");
      }
      for (const shot of this.shots) {
        const { type, age } = shot;
        ctx.save();
        ctx.translate(Math.round(shot.x + shot.w / 2 - camera), Math.round(shot.y + shot.h / 2));
        ctx.scale(Math.sign(shot.vx) || 1, 1);
        if (shot.power > 0.5) glow(ctx, 0, 0, 32, "#ffe49775");
        if (type === "wave") {
          const half = shot.h / 2;
          glow(ctx, shot.w / 3, 0, shot.h * 1.6, "#47a9ffae");
          for (let row = -Math.floor(half); row < half; row += 2) {
            const span = Math.sqrt(1 - (row / half) ** 2) * shot.w;
            const jitter = Math.sin(time * 65 + row) * shot.power * 10;
            rect(ctx, -span / 2 + jitter, row, span, 2, sparks.wave[2]);
            rect(ctx, -span / 3, row, span * 0.81, 2, sparks.wave[1]);
            if (Math.abs(row) < half * 0.58) rect(ctx, -span / 3 + 3, row, span * 0.76, 2, sparks.wave[0]);
          }
        } else if (sparks[type]) {
          const colors = sparks[type];
          glow(ctx, 0, 0, 29, colors[1]);
          for (let i = 0; i < 7; i++) {
            rect(ctx, -5 * i, Math.sin(time * 30 + i) * 3 - 3, 6, 8 - i, colors[i % colors.length]);
          }
          rect(ctx, -6, -6, 12, 12, colors[0]);
          rect(ctx, -4, -4, type === "ice" ? 16 : 8, 8, "#ffffff");
        } else if (type === "bomb") {
          rect(ctx, -8, -7, 16, 15, "#171225");
          rect(ctx, -5, -5, 5, 4, "#ac95bd");
          rect(ctx, -2, -12, 4, 6, "#ffb444");
        } else if (type === "boomerang") {
          ctx.rotate(age * 19);
          for (let i = 0; i < 7; i++) rect(ctx, i * 3 - 10, Math.abs(3 - i) * 3 - 5, 5, 5, "#ffca61");
        } else {
          if (type === "axe") ctx.rotate(age * 17);
          rect(ctx, -12, -2, 10, 4, "#c88348");
          rect(ctx, -3, -5, 3, 10, "#ffdf73");
          rect(ctx, 0, -2, 12, 4, "#effaff");
          if (type === "axe") rect(ctx, 4, -10, 8, 20, "#b1d3e8");
        }
        ctx.restore();
      }
    }
  }
  window.Combat = Combat;
})();
