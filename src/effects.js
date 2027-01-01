(function () {
  "use strict";
  const { rect, glow } = window.Sprites;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wrap = (value, period) => ((value % period) + period) % period;

  function originalWeather(ctx, camera, time) {
    for (let i = 0; i < 6; i++) {
      const x = (i * 281 + time * 25 + 2200 - camera * 0.7) % 1440 - 240;
      ctx.save();
      ctx.translate(x, 452 + 18 * Math.sin(time + i));
      ctx.scale(1, 0.19);
      glow(ctx, 0, 0, 290, "#c7b1ed44");
      ctx.restore();
    }
    for (let i = 0; i < 100; i++) {
      const x = (i * 137 + 3840 - camera - time * 42 % 960) % 960;
      const y = (i * 317 + time * 448) % 540;
      rect(ctx, x, y, 1, 8, "#b8d4ff31");
      if (i % 3 === 0) {
        rect(ctx, x, 480 - (i * 73 + time * 25) % 270, 2, 2, "#ffb268cd");
      }
    }
  }

  function swampAir(ctx, camera, time) {
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 369 + time * 14 - camera * 0.58, 1480) - 260;
      ctx.save();
      ctx.translate(x, 443 + Math.sin(time * 0.4 + i) * 19);
      ctx.scale(1, 0.12);
      glow(ctx, 0, 0, 260, "#b9e9c43b");
      ctx.restore();
    }
    for (let i = 0; i < 31; i++) {
      const x = wrap(i * 139 + Math.sin(time * 0.9 + i) * 19 - camera * 0.72, 1000) - 20;
      const y = 263 + (i * 59) % 225 + Math.sin(time * 1.36 + i * 1.6) * 20;
      const bright = Math.sin(time * 2.2 + i * 2.7);
      if (bright > 0.78) glow(ctx, x, y, 10, "#d9f0796e");
      if (bright > -0.2) rect(ctx, x, y, 2, 2, bright > 0.5 ? "#eff59c" : "#b2d98299");
    }
  }

  function dust(ctx, camera, time, castle) {
    for (let i = 0; i < 45; i++) {
      const x = wrap(i * 151 + time * (3 + i % 7) - camera * 0.61, 984) - 12;
      const y = wrap(i * 113 - time * (2 + i % 4), 467) + Math.sin(time * 0.66 + i) * 9;
      const color = castle ? (i % 6 ? "#c5a5e462" : "#ead0f2a6") : (i % 6 ? "#cebea046" : "#f0d5a073");
      rect(ctx, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, color);
    }
  }

  function snowfall(ctx, camera, time) {
    for (let i = 0; i < 110; i++) {
      const gust = 84 + (i % 19) * 5;
      const x = wrap(i * 137 - time * gust - camera * 0.7, 1000) - 20;
      const y = wrap(i * 217 + time * (20 + i % 29), 540);
      const near = i % 4 === 0;
      rect(ctx, x, y, near ? 7 : 2, near ? 2 : 1, near ? "#dcecffb0" : "#d7e8ff65");
    }
    for (let i = 0; i < 12; i++) {
      const x = wrap(i * 239 - time * (206 + i % 4 * 21) - camera * 0.85, 1050) - 45;
      const y = 123 + i * 83 % 357 + 5 * Math.sin(time + i);
      rect(ctx, x, y, 18 + i % 5 * 11, 1, "#d1e3fc3b");
    }
  }

  function forestMotes(ctx, camera, time) {
    for (let i = 0; i < 38; i++) {
      const sway = Math.sin(time * 0.78 + i * 1.7);
      const x = wrap(i * 157 + time * (7 + i % 5) + sway * 13 - camera * 0.53, 1008) - 24;
      const y = 226 + i * 67 % 274 + Math.sin(time * 1.23 + i) * 13;
      const bright = Math.sin(time * 2.3 + i * 2.63) > 0.44;
      if (bright) glow(ctx, x, y, 9, "#ffc17572");
      rect(ctx, x, y, bright ? 2 : 1, bright ? 2 : 1, bright ? "#ffe5a6" : "#e5aa6394");
    }
  }

  function crystalDust(ctx, camera, time) {
    for (let i = 0; i < 43; i++) {
      const x = wrap(i * 163 + time * (3 + i % 5) - camera * 0.49, 988) - 14;
      const y = 151 + wrap(i * 41 - time * (5 + i % 7), 359);
      const bright = i % 7 === 0;
      rect(ctx, x, y, bright ? 2 : 1, bright ? 2 : 1, i % 3 ? "#91efdba0" : "#e4a8e1a6");
      if (bright && Math.sin(time * 1.7 + i) > 0.15) {
        rect(ctx, x - 3, y, 8, 1, "#9dcfd1a0");
        rect(ctx, x, y - 3, 1, 8, "#dff4eaa9");
      }
    }
  }

  function gusts(ctx, camera, time, count, speed, color, high, span) {
    for (let i = 0; i < count; i++) {
      const x = wrap(i * 281 - time * (speed + i % 5 * 23) - camera * 0.7, 1152) - 118;
      const y = high + i * 83 % span + Math.sin(time * 2 + i * 0.9) * 9;
      const length = 22 + i * 13 % 75;
      rect(ctx, x, y, length, 1, color);
      rect(ctx, x + length * 0.3, y + 2, length * 0.4, 1, color);
      if (i % 3 === 0) rect(ctx, x + length + 6, y - 1, length * 0.2, 1, color);
    }
  }

  function harborRain(ctx, camera, time) {
    const drift = Math.sin(time * 0.85) * 48;
    for (let i = 0; i < 172; i++) {
      const near = i % 5 === 0;
      const x = wrap(i * 197 - time * (168 + i % 33 * 4) - drift - camera * 0.62, 1018) - 30;
      const y = wrap(i * 317 + time * (346 + i % 42 * 6), 568) - 14;
      const color = near ? "#bfedffd1" : i % 3 ? "#a9d8ef68" : "#b6dfed8a";
      for (let step = 0; step < (near ? 6 : 3); step++) {
        rect(ctx, x + step, y - step * 3, near ? 2 : 1, 3, color);
      }
    }
    for (let i = 0; i < 28; i++) {
      const x = wrap(i * 167 - camera * 0.44, 990) - 14;
      const y = 468 + i * 19 % 65;
      const age = wrap(time * 9 + i * 0.63, 6);
      if (age < 2.7) {
        rect(ctx, x - age * 2, y - age, 2 + age * 4, 1, "#a4ced69a");
        rect(ctx, x + 2, y + 2, 3, 1, "#a4ced669");
      }
    }
    gusts(ctx, camera, time, 16, 252, "#b0e1ef41", 113, 388);
  }

  function observatorySnow(ctx, camera, time) {
    for (let i = 0; i < 137; i++) {
      const close = i % 5 === 0;
      const drift = Math.sin(time * (close ? 2 : 1.1) + i) * (close ? 24 : 12);
      const x = wrap(i * 167 - time * (52 + i % 25 * 4) + drift - camera * 0.62, 1024) - 32;
      const y = wrap(i * 209 + time * (23 + i % 29), 550) - 5;
      const color = close ? "#f5e9ffd9" : i % 3 ? "#d8e7ff8a" : "#dec9eea0";
      rect(ctx, x, y, close ? 5 : 2, close ? 2 : 1, color);
      if (close) rect(ctx, x + 2, y - 1, 2, 4, color);
    }
    gusts(ctx, camera, time, 12, 165, "#d1d9fc3c", 94, 381);
  }

  class Effects {
    constructor() {
      this.particles = [];
      this.shake = 0;
      this.red = 0;
      this.storm = 0;
    }

    burst(x, y, colors, count, speed) {
      for (let i = 0; i < count && this.particles.length < 160; i++) {
        this.particles.push({
          x, y, vx: (Math.random() - 0.5) * speed * 2, vy: -Math.random() * speed,
          life: 0.22 + Math.random() * 0.38, color: colors[i % colors.length]
        });
      }
    }

    update(dt) {
      this.shake = Math.max(0, this.shake - dt * 42);
      this.red = Math.max(0, this.red - dt);
      this.storm = Math.max(0, this.storm - dt);
      for (const p of this.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 370 * dt;
        p.life -= dt;
      }
      this.particles = this.particles.filter(p => p.life > 0);
    }

    shakeCamera(ctx) {
      if (!reduced && this.shake > 0) {
        ctx.translate(Math.round(Math.sin(this.shake * 4) * this.shake), Math.round(this.shake / 2));
      }
    }

    draw(ctx, camera, time, index = 0) {
      const motion = reduced ? 0 : time;
      switch (index) {
        case 1: swampAir(ctx, camera, motion); break;
        case 2: dust(ctx, camera, motion, false); break;
        case 3: snowfall(ctx, camera, motion); break;
        case 4: dust(ctx, camera, motion, true); break;
        case 5: forestMotes(ctx, camera, motion); break;
        case 6: crystalDust(ctx, camera, motion); break;
        case 7: harborRain(ctx, camera, motion); break;
        case 8: observatorySnow(ctx, camera, motion); break;
        case 9: gusts(ctx, camera, motion, 12, 151, "#d5c1e23b", 120, 308); break;
        default: originalWeather(ctx, camera, time);
      }
      for (const p of this.particles) {
        const size = Math.ceil(p.life * 8);
        rect(ctx, p.x - camera, p.y, size, size, p.color);
      }
      if (!reduced && this.storm > 0) rect(ctx, 0, 0, 960, 540, `rgba(200,210,255,${this.storm})`);
      if (this.red > 0) rect(ctx, 0, 0, 960, 540, `rgba(225,20,50,${this.red})`);
    }
  }
  window.Effects = Effects;
})();
