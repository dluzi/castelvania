(function () {
  "use strict";
  const { rect, glow } = window.Sprites;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WIDTH = 576;
  const HEIGHT = 270;
  const VIEW = 960;
  const cache = [];
  const wrap = (value, period) => ((value % period) + period) % period;

  // Each stage builds its half-resolution artwork once, on first visit.
  function layer(paint) {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    paint(canvas.getContext("2d"));
    return canvas;
  }

  function gradient(ctx, top, bottom, start = 0, end = HEIGHT) {
    const fade = ctx.createLinearGradient(0, start, 0, end);
    fade.addColorStop(0, top);
    fade.addColorStop(1, bottom);
    rect(ctx, 0, start, WIDTH, end - start, fade);
  }

  function polygon(ctx, color, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function moon(ctx, x, y, radius, rim, core) {
    glow(ctx, x, y, radius * 3.2, rim);
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
      rect(ctx, x - half, y + dy, half * 2 + 1, 1, core);
      if (dy > 5) rect(ctx, x - half + 3, y + dy, Math.max(0, half - 3), 1, rim);
    }
  }

  function tree(ctx, x, y, lean, trunk, edge) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(lean, 1);
    polygon(ctx, trunk, [[-29, 0], [-13, -6], [-7, -19], [-4, -44], [4, -72],
      [-4, -102], [7, -91], [12, -72], [7, -48], [10, -18], [17, -5], [30, 0]]);
    polygon(ctx, trunk, [[2, -42], [-16, -55], [-27, -77], [-48, -87], [-29, -84],
      [-37, -99], [-22, -83], [-17, -66], [2, -54]]);
    polygon(ctx, trunk, [[6, -61], [24, -75], [30, -96], [47, -110], [40, -97],
      [52, -100], [35, -90], [31, -72], [8, -51]]);
    polygon(ctx, edge, [[-9, -4], [-3, -21], [0, -46], [8, -71], [4, -47], [5, -19]]);
    for (const [dx, dy, length] of [[-25, -74, 12], [-42, -86, 8], [25, -74, 13], [40, -97, 8]]) {
      rect(ctx, dx, dy, 2, length, edge);
      rect(ctx, dx + 2, dy, 2, length / 2, edge);
    }
    ctx.restore();
  }

  function swamp() {
    return [
      [layer(ctx => {
        gradient(ctx, "#101c2d", "#587679");
        moon(ctx, 380, 66, 38, "#b9e0ab44", "#bfd7b0");
        for (let i = 0; i < 75; i++) {
          rect(ctx, i * 67 % WIDTH, 10 + i * 53 % 139, 1 + i % 2, 1, "#b5dac24d");
        }
      }), 0.06],
      [layer(ctx => {
        for (let x = 0; x < WIDTH; x += 2) {
          const y = 162 + 16 * Math.sin(x * Math.PI / 96) + 5 * Math.cos(x * Math.PI / 32);
          rect(ctx, x, y, 2, HEIGHT - y, "#38585d");
        }
        for (let i = 0; i < 12; i++) {
          tree(ctx, 45 + i * 48, 211 + i * 11 % 21, (i % 2 ? -1 : 1) * 0.65,
            "#304d54", "#43646a");
        }
        gradient(ctx, "#88bab100", "#84b1a48c", 173, 252);
      }), 0.23],
      [layer(ctx => {
        for (const [x, y, lean] of [[65, 250, 1], [203, 239, -1], [340, 248, 1], [493, 251, -1]]) {
          tree(ctx, x, y, lean, "#182f37", "#284c46");
          rect(ctx, x - 28, y - 2, 54, 3, "#1b343c");
          rect(ctx, x - 17, y + 3, 40, 1, "#698d784e");
        }
        for (let i = 0; i < 70; i++) {
          const x = 4 + i * 97 % (WIDTH - 10);
          const y = 229 + i * 17 % 24;
          rect(ctx, x, y, 1, 4 + i % 7, "#233f42");
          rect(ctx, x - 1, y - 1, 3, 2, "#304f4d");
        }
      }), 0.49]
    ];
  }

  function masonry(ctx, tones) {
    rect(ctx, 0, 0, WIDTH, HEIGHT, tones[0]);
    for (let row = 0; row < 17; row++) {
      for (let col = -1; col < 18; col++) {
        const x = col * 32 + (row % 2) * 16, y = row * 16;
        const variation = wrap(col * 7 + row * 17, 5);
        rect(ctx, x + 1, y + 1, 31, 15, tones[variation < 2 ? 1 : 2]);
        rect(ctx, x + 2, y + 1, 29, 1, tones[3]);
        rect(ctx, x + 3 + variation * 4, y + 6, 6, 1, tones[0]);
        rect(ctx, x + 6, y + 11, 2, 1, tones[3]);
      }
    }
    gradient(ctx, "#0d0a18af", "#0d0a1800", 0, 134);
    gradient(ctx, "#0d0a1800", "#0d0a18d9", 192, HEIGHT);
  }

  function arch(ctx, x, top, half, end, color) {
    for (let dx = -half; dx <= half; dx++) {
      const y = top + Math.round(half * 1.25 * (Math.abs(dx) / half) ** 1.55);
      if (y < end) rect(ctx, x + dx, y, 1, end - y, color);
    }
  }

  function column(ctx, x, end, stone, trim) {
    rect(ctx, x - 6, 0, 13, end, stone);
    rect(ctx, x - 4, 0, 2, end, trim);
    rect(ctx, x + 4, 0, 2, end, "#110e1e");
    for (const y of [54, 60, end - 21, end - 16, end - 5]) {
      rect(ctx, x - 10, y, 21, 4, stone);
      rect(ctx, x - 10, y, 21, 1, trim);
    }
  }

  function sarcophagus(ctx, x, y) {
    polygon(ctx, "#2c2b42", [[x - 55, y], [x - 48, y - 9], [x + 45, y - 9], [x + 55, y],
      [x + 51, y + 21], [x - 50, y + 21]]);
    rect(ctx, x - 54, y - 1, 108, 3, "#5c5368");
    rect(ctx, x - 48, y + 17, 97, 3, "#18172a");
    for (const dx of [-37, -19, 0, 19, 37]) {
      rect(ctx, x + dx - 5, y + 6, 11, 8, "#211f34");
      rect(ctx, x + dx - 1, y + 5, 3, 8, "#494359");
      rect(ctx, x + dx - 3, y + 7, 7, 2, "#494359");
    }
    polygon(ctx, "#555064", [[x - 29, y - 4], [x - 17, y - 7], [x + 14, y - 7], [x + 19, y - 5],
      [x + 26, y - 5], [x + 28, y - 2], [x + 17, y - 2], [x + 13, y - 3], [x - 29, y - 2]]);
  }

  function skull(ctx, x, y) {
    rect(ctx, x + 1, y, 7, 1, "#817783");
    rect(ctx, x, y + 1, 9, 5, "#817783");
    rect(ctx, x + 2, y + 6, 5, 2, "#635a6e");
    rect(ctx, x + 1, y + 3, 2, 2, "#221d30");
    rect(ctx, x + 6, y + 3, 2, 2, "#221d30");
    rect(ctx, x + 4, y + 5, 1, 2, "#221d30");
  }

  function crypt() {
    return [
      [layer(ctx => masonry(ctx, ["#171424", "#272237", "#2d273c", "#3c3246"])), 0.13],
      [layer(ctx => {
        for (const x of [96, 288, 480]) {
          arch(ctx, x, 36, 74, 229, "#171426");
          arch(ctx, x, 39, 70, 225, "#504252");
          arch(ctx, x, 48, 62, 226, "#342b42");
          arch(ctx, x, 54, 55, 222, "#1b182a");
          rect(ctx, x - 62, 140, 124, 2, "#352e43");
          rect(ctx, x - 65, 174, 130, 3, "#564859");
          rect(ctx, x - 63, 177, 126, 4, "#211d32");
          rect(ctx, x - 51, 157, 24, 1, "#45394e");
          for (const dx of [-45, -23, 16, 37]) skull(ctx, x + dx, 166);
          for (const dx of [-38, 24]) rect(ctx, x + dx, 170, 13, 1, "#695f71");
          sarcophagus(ctx, x, 213);
        }
      }), 0.37],
      [layer(ctx => {
        for (const x of [0, 192, 384, WIDTH]) column(ctx, x, 244, "#332a40", "#524457");
      }), 0.48]
    ];
  }

  function mountainRange(ctx, points, rock, face, snow) {
    polygon(ctx, rock, [...points, [WIDTH, HEIGHT], [0, HEIGHT]]);
    for (let i = 1; i < points.length - 1; i += 2) {
      const [x, y] = points[i];
      const [right, shoulder] = points[i + 1];
      polygon(ctx, face, [[x, y], [right, shoulder], [right - 10, 235], [x + 17, y + 76],
        [x + 22, y + 47], [x - 3, y + 30]]);
      polygon(ctx, snow, [[x, y], [x + 38, y + 35], [x + 16, y + 27],
        [x + 25, y + 41], [x + 7, y + 32], [x + 1, y + 45],
        [x - 5, y + 29], [x - 27, y + 39]]);
    }
  }

  function mountain() {
    return [
      [layer(ctx => {
        gradient(ctx, "#141d3f", "#7890ad");
        moon(ctx, 444, 71, 32, "#b3cbfc44", "#cedced");
        for (let i = 0; i < 25; i++) {
          const x = 32 + i * 91 % 490, y = 26 + i * 67 % 106;
          rect(ctx, x, y, 12 + i * 11 % 43, 1 + i % 2, "#a9bad838");
        }
      }), 0.035],
      [layer(ctx => {
        mountainRange(ctx, [[0, 165], [96, 52], [171, 136], [231, 65], [306, 145],
          [397, 71], [456, 154], [516, 93], [WIDTH, 165]], "#455674", "#334263", "#9faccc");
        gradient(ctx, "#8dadd500", "#91a7c994", 144, 239);
      }), 0.17],
      [layer(ctx => {
        mountainRange(ctx, [[0, 219], [86, 111], [164, 213], [288, 86], [404, 211],
          [491, 118], [WIDTH, 219]], "#2c385a", "#202d4c", "#9cb0cc");
        for (let x = 0; x < WIDTH; x += 2) {
          const y = 233 + 8 * Math.sin(x * Math.PI / 96) + 4 * Math.sin(x * Math.PI / 24);
          rect(ctx, x, y, 2, HEIGHT - y, "#172438");
        }
        for (let i = 0; i < 45; i++) {
          const x = 5 + i * 73 % (WIDTH - 10);
          const y = 232 + 8 * Math.sin(x * Math.PI / 96);
          for (let row = 0; row < 3; row++) {
            const half = 2 + row * 2;
            polygon(ctx, "#182638", [[x, y - 19 + row * 5], [x - half, y - 11 + row * 5],
              [x + half, y - 11 + row * 5]]);
            rect(ctx, x - 1, y - 18 + row * 5, 1, 3, "#738ba9");
          }
        }
      }), 0.42]
    ];
  }

  function windowGlass(ctx, x, colors) {
    arch(ctx, x, 22, 53, 172, "#1a1428");
    arch(ctx, x, 25, 49, 168, "#67516e");
    arch(ctx, x, 31, 44, 163, "#20162d");
    for (let dx = -39; dx <= 39; dx++) {
      const start = 40 + Math.floor(52 * (Math.abs(dx) / 39) ** 1.55);
      for (let y = start; y < 158; y++) {
        const a = wrap(dx + y, 14), b = wrap(dx - y, 14);
        if (a > 1 && b > 1) {
          const pane = wrap(Math.floor((dx + y) / 14) * 3 + Math.floor((dx - y) / 14), colors.length);
          rect(ctx, x + dx, y, 1, 1, colors[pane]);
        }
      }
    }
    for (const offset of [-19, 0, 19]) rect(ctx, x + offset - 1, 92, 3, 66, "#2d2036");
    for (let y = -15; y <= 15; y++) {
      const width = Math.floor(Math.sqrt(225 - y * y));
      rect(ctx, x - width, 77 + y, width * 2 + 1, 1, "#26192d");
      const inner = Math.max(0, width - 3);
      if (y !== 0) rect(ctx, x - inner, 77 + y, inner * 2 + 1, 1, colors[wrap(y, 3)]);
    }
    rect(ctx, x - 1, 64, 3, 27, "#32213c");
    rect(ctx, x - 51, 160, 103, 4, "#7b566e");
    glow(ctx, x, 116, 59, "#e984b752");
  }

  function bookshelf(ctx, x, y, width) {
    const books = ["#58364d", "#524263", "#424c59", "#6b494e", "#6b565c"];
    rect(ctx, x - 2, y - 2, width + 4, 70, "#3d293e");
    rect(ctx, x, y, width, 66, "#191423");
    for (let row = 0; row < 3; row++) {
      const shelf = y + row * 21 + 19;
      for (let dx = 4; dx < width - 6; dx += 5) {
        const height = 7 + (dx * 3 + row * 11) % 11;
        rect(ctx, x + dx, shelf - height, 3 + dx % 2, height, books[(dx + row * 2 + Math.floor(dx / 5)) % books.length]);
        rect(ctx, x + dx, shelf - height + 2, 3, 1, "#8b6a63");
      }
      rect(ctx, x - 2, shelf, width + 4, 3, "#53384c");
      rect(ctx, x - 2, shelf, width + 4, 1, "#735065");
    }
  }

  function castle() {
    return [
      [layer(ctx => masonry(ctx, ["#150f22", "#261d33", "#2f2239", "#42304a"])), 0.09],
      [layer(ctx => {
        windowGlass(ctx, 96, ["#6b4896", "#433d82", "#9c4e83", "#ae6b82", "#52738e"]);
        windowGlass(ctx, 288, ["#81508f", "#704181", "#a55070", "#b77b77", "#485784"]);
        windowGlass(ctx, 480, ["#59559a", "#4e407d", "#834f8e", "#a35e8a", "#5d7b8c"]);
        for (const x of [7, 199, 391]) bookshelf(ctx, x, 167, 178);
      }), 0.33],
      [layer(ctx => {
        for (const x of [0, 192, 384, WIDTH]) column(ctx, x, 244, "#34243d", "#65445e");
      }), 0.52]
    ];
  }

  function candle(ctx, x, y, time, floating) {
    const flicker = Math.sin(time * 12 + x % 17);
    glow(ctx, x, y - 5, 22 + flicker * 2, "#ffad5266");
    rect(ctx, x - 2, y, 4, 13, "#d7b487");
    rect(ctx, x + 1, y, 1, 13, "#8a6466");
    rect(ctx, x - 1, y - 5, 3, 4, "#ffbb68");
    rect(ctx, x + Math.round(flicker), y - 8, 2, 5, "#fff0b0");
    if (!floating) rect(ctx, x - 5, y + 13, 10, 2, "#84616d");
  }

  function ghost(ctx, x, y) {
    glow(ctx, x, y, 44, "#a7b6fa36");
    polygon(ctx, "#a7b7e955", [[x - 19, y + 19], [x - 13, y + 2], [x - 11, y - 13],
      [x - 6, y - 20], [x + 4, y - 21], [x + 11, y - 15], [x + 14, y + 2],
      [x + 22, y + 12], [x + 10, y + 17], [x + 2, y + 12], [x - 6, y + 22], [x - 11, y + 15]]);
    rect(ctx, x - 5, y - 8, 3, 4, "#17193284");
    rect(ctx, x + 4, y - 8, 3, 4, "#17193284");
    rect(ctx, x - 1, y, 3, 3, "#60689491");
  }

  function drawWater(ctx, camera, time) {
    // The opaque ground covers this strip everywhere except the floor gaps.
    rect(ctx, 0, 510, VIEW, 30, "#203f48");
    rect(ctx, 0, 510, VIEW, 2, "#699181");
    for (let i = 0; i < 85; i++) {
      const x = wrap(i * 127 + time * (4 + i % 4) - camera, 1024) - 32;
      rect(ctx, x, 514 + i * 13 % 25, 5 + i * 7 % 31, 1, i % 3 ? "#46736b" : "#92b694a0");
    }
    for (let i = 0; i < 24; i++) {
      const x = wrap(i * 211 - camera, 1008) - 24;
      const age = wrap(time * 11 + i * 3.7, 28);
      if (age < 19) {
        rect(ctx, x, 534 - age, 3, 1, "#83b7ab");
        rect(ctx, x, 536 - age, 3, 1, "#578581");
      }
    }
  }

  const forestTrees = [[44, 237, 1], [179, 242, -1], [323, 237, 1], [495, 242, -1]];
  const forestLanterns = [[71, 157], [154, 177], [350, 153], [470, 163], [551, 209]];

  function lantern(ctx, x, y, flicker) {
    glow(ctx, x, y + 2, 29 + flicker, "#ff9a4568");
    rect(ctx, x - 1, y - 15, 2, 11, "#33252a");
    for (let dy = -14; dy < -4; dy += 3) rect(ctx, x - 1, y + dy, 1, 1, "#8f7761");
    rect(ctx, x - 4, y - 5, 9, 2, "#9e6e46");
    rect(ctx, x - 5, y - 3, 11, 11, "#372733");
    rect(ctx, x - 3, y - 2, 7, 9, "#d27239");
    rect(ctx, x - 2, y - 1, 5, 6, "#ffc46a");
    rect(ctx, x - 1, y + 2 - flicker, 3, 4 + flicker, "#fff1a7");
    rect(ctx, x, y - 3, 1, 11, "#946040");
    rect(ctx, x - 5, y + 8, 11, 2, "#955c42");
    rect(ctx, x - 1, y + 10, 3, 2, "#664546");
  }

  function lanternForest() {
    return [
      [layer(ctx => {
        gradient(ctx, "#110d25", "#516367");
        moon(ctx, 406, 88, 29, "#b0c8b748", "#bdcfb3");
        for (let i = 0; i < 86; i++) {
          rect(ctx, i * 59 % WIDTH, 17 + i * 43 % 120, 1 + i % 2, 1, "#d2d7c04e");
        }
        for (let x = 0; x < WIDTH; x += 4) {
          const y = 137 + Math.sin(x * Math.PI / 144) * 13 + Math.cos(x * Math.PI / 36) * 6;
          rect(ctx, x, y, 4, HEIGHT - y, "#374353");
        }
      }), 0.06],
      [layer(ctx => {
        for (let i = 0; i < 16; i++) {
          const x = 9 + i * 37, y = 178 + i * 13 % 47;
          tree(ctx, x, y, i % 2 ? 0.9 : -0.75, "#252c40", "#353d49");
        }
        gradient(ctx, "#848a8d00", "#94a49865", 163, 241);
        for (let x = 0; x < WIDTH; x += 4) {
          const y = 230 + Math.sin(x * Math.PI / 96) * 9;
          rect(ctx, x, y, 4, HEIGHT - y, "#26373b");
        }
        for (let i = 0; i < 74; i++) {
          const x = i * 107 % WIDTH, y = 240 + i * 19 % 26;
          rect(ctx, x, y, 3 + i % 8, 1, i % 5 ? "#3e4c47" : "#687051");
        }
      }), 0.25],
      [layer(ctx => {
        for (const [x, y, lean] of forestTrees) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(lean, 1.32);
          tree(ctx, 0, 0, 1.2, "#171825", "#363342");
          polygon(ctx, "#171825", [[3, -72], [1, -116], [-14, -133], [-32, -137],
            [-5, -138], [13, -121], [17, -86], [11, -71]]);
          polygon(ctx, "#2a2c38", [[3, -115], [-15, -133], [-25, -135], [-8, -137], [9, -120]]);
          for (let i = 0; i < 14; i++) {
            const dx = -32 + i * 13 % 74, dy = -136 + i * 23 % 39;
            rect(ctx, dx, dy, 15 + i % 9, 5, "#202032");
            rect(ctx, dx + 2, dy + 1, 7, 1, "#313443");
          }
          ctx.restore();
          for (const dx of [-23, -15, 13, 23]) {
            rect(ctx, x + dx - 3, y + 3, 9, 2, "#3f5146");
            rect(ctx, x + dx, y, 3, 3, "#5d6750");
          }
        }
        for (const [x, y] of forestLanterns) {
          const direction = x === 154 ? 1 : -1;
          polygon(ctx, "#242634", [[x, y - 16], [x + direction * 12, y - 24],
            [x + direction * 27, y - 37], [x + direction * 29, y - 34],
            [x + direction * 14, y - 21], [x + 1, y - 14]]);
          rect(ctx, x - 1, y - 16, 3, 2, "#635657");
        }
      }), 0.47]
    ];
  }

  function crystal(ctx, x, y, height, lean, warm) {
    const half = Math.round(height * 0.25);
    const tip = x + lean;
    const colors = warm ? ["#463374", "#8552a5", "#bd7bd2", "#ffd0ec"] :
      ["#17445d", "#23758a", "#59c9c2", "#c0fbe3"];
    polygon(ctx, colors[0], [[x - half, y], [tip - half, y - height + 13], [tip, y - height],
      [tip + half, y - height + 10], [x + half, y]]);
    polygon(ctx, colors[1], [[x, y - 2], [tip, y - height], [tip + half, y - height + 10], [x + half, y]]);
    polygon(ctx, colors[2], [[x - 3, y - 4], [tip - half, y - height + 13], [tip, y - height],
      [tip + 2, y - height + 15], [x + 2, y - 12]]);
    polygon(ctx, colors[3], [[tip - half + 2, y - height + 12], [tip, y - height],
      [tip + 2, y - height + 9], [tip - 4, y - height + 18]]);
  }

  function crystalMines() {
    return [
      [layer(ctx => {
        gradient(ctx, "#16132d", "#236274");
        for (const x of [97, 282, 470]) glow(ctx, x, 179, 118, "#68e7bf57");
        for (let i = 0; i < 17; i++) {
          const x = i * 41 % WIDTH, y = 117 + i * 19 % 79;
          arch(ctx, x, y, 32 + i % 11, HEIGHT, i % 3 ? "#24404e" : "#25334a");
        }
        for (let i = 0; i < 100; i++) {
          rect(ctx, i * 59 % WIDTH, 51 + i * 13 % 156, 2 + i % 4, 1, "#8ac8c433");
        }
      }), 0.07],
      [layer(ctx => {
        const roof = [[0, 88], [33, 74], [64, 80], [91, 39], [131, 31], [164, 60],
          [198, 46], [226, 74], [263, 60], [294, 85], [324, 55], [347, 42], [376, 63],
          [423, 40], [461, 66], [487, 58], [530, 80], [553, 72], [WIDTH, 88]];
        polygon(ctx, "#15172e", [[0, 0], [WIDTH, 0], ...roof.slice().reverse()]);
        for (let i = 0; i < roof.length - 1; i++) {
          const [x, y] = roof[i];
          const [right, next] = roof[i + 1];
          polygon(ctx, i % 2 ? "#222941" : "#292746", [[x, y - 21], [right, next - 15],
            [right, next], [x + 9, y + 13 + i % 4 * 6], [x, y]]);
          rect(ctx, x + 4, y - 4, 10, 2, "#413a5b");
        }
        for (const x of [83, 278, 487]) {
          rect(ctx, x - 4, 104, 9, 131, "#30252e");
          rect(ctx, x - 4, 105, 2, 130, "#6a4849");
          rect(ctx, x - 34, 103, 68, 7, "#403039");
          rect(ctx, x - 34, 103, 68, 2, "#765352");
          polygon(ctx, "#584048", [[x, 136], [x - 26, 108], [x - 21, 108], [x + 2, 128]]);
          polygon(ctx, "#584048", [[x, 136], [x + 26, 108], [x + 21, 108], [x - 2, 128]]);
        }
        for (const y of [204, 211]) {
          rect(ctx, 0, y, WIDTH, 4, "#473b4a");
          rect(ctx, 0, y, WIDTH, 1, "#88626c");
        }
        for (let x = 0; x < WIDTH; x += 24) rect(ctx, x, 203, 3, 15, "#251e34");
      }), 0.28],
      [layer(ctx => {
        for (const [x, y, size] of [[29, 251, 42], [142, 245, 64], [241, 257, 46],
          [363, 246, 67], [439, 258, 47], [544, 246, 52]]) {
          glow(ctx, x, y - 21, size * 0.85, "#50dfd566");
          polygon(ctx, "#1a2637", [[x - 43, y + 12], [x - 33, y + 1], [x - 13, y - 7],
            [x + 21, y - 5], [x + 37, y + 4], [x + 43, y + 12]]);
          crystal(ctx, x - 16, y, size * 0.68, -11, true);
          crystal(ctx, x + 14, y + 3, size * 0.57, 11, false);
          crystal(ctx, x, y + 2, size, -4, false);
          rect(ctx, x - 22, y + 4, 16, 2, "#326371");
          rect(ctx, x + 7, y + 7, 23, 1, "#326371");
        }
      }), 0.51]
    ];
  }

  function brokenShip(ctx, x, y, size, mirror) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(mirror * size, size);
    polygon(ctx, "#141c2b", [[-99, -22], [-80, -13], [-44, -17], [-11, -5], [19, -8],
      [38, -18], [74, -16], [91, -34], [88, -2], [65, 19], [-47, 22], [-76, 8]]);
    polygon(ctx, "#493c49", [[-97, -22], [-80, -13], [-44, -17], [-11, -5], [19, -8],
      [38, -18], [74, -16], [88, -29], [78, -12], [40, -11], [20, -2], [-14, 1], [-45, -10], [-80, -8]]);
    for (let i = 0; i < 7; i++) {
      rect(ctx, -46 + i * 17, 5 + i % 2 * 2, 8, 2, "#3e3642");
      rect(ctx, -43 + i * 17, 1 + i % 2 * 2, 3, 3, "#829c926e");
    }
    polygon(ctx, "#302b3a", [[-38, -8], [-19, -120], [-12, -132], [-15, -107], [-29, -7]]);
    polygon(ctx, "#523e49", [[-35, -10], [-18, -116], [-16, -118], [-32, -10]]);
    polygon(ctx, "#756071", [[-55, -107], [25, -86], [24, -82], [-55, -103]]);
    polygon(ctx, "#3e4053", [[-51, -103], [24, -83], [10, -50], [12, -65], [-2, -57],
      [-12, -63], [-9, -39], [-25, -50], [-33, -77], [-50, -82]]);
    polygon(ctx, "#555267", [[-51, -103], [-14, -93], [-22, -83], [-25, -55], [-33, -77], [-50, -82]]);
    polygon(ctx, "#473847", [[36, -11], [46, -71], [55, -82], [52, -68], [42, -12]]);
    polygon(ctx, "#534653", [[26, -59], [67, -51], [66, -49], [26, -57]]);
    for (let i = 0; i < 24; i++) {
      rect(ctx, -55 + i * 1.15, -103 + i * 3.63, 1, 3, "#827367");
      rect(ctx, 25 + i * 1.47, -82 + i * 2.9, 1, 2, "#74636a");
    }
    ctx.restore();
  }

  function shipwreckHarbor() {
    return [
      [layer(ctx => {
        gradient(ctx, "#17182b", "#526c7c", 0, 164);
        rect(ctx, 0, 164, WIDTH, HEIGHT - 164, "#203749");
        glow(ctx, 378, 131, 120, "#bad9d049");
        for (let i = 0; i < 42; i++) {
          const x = i * 137 % WIDTH, y = 18 + i * 41 % 124;
          const width = 39 + i * 23 % 102;
          const color = ["#18223877", "#26304483", "#7a8f9a32"][i % 3];
          rect(ctx, x, y, width, 3 + i % 7, color);
          rect(ctx, x - WIDTH, y, width, 3 + i % 7, color);
        }
      }), 0.04],
      [layer(ctx => {
        polygon(ctx, "#293e50", [[0, 164], [45, 153], [81, 145], [117, 149], [141, 137],
          [177, 151], [238, 158], [306, 163], [352, 155], [425, 145], [475, 156], [WIDTH, 164]]);
        for (const [x, y] of [[67, 131], [107, 123], [137, 117], [450, 135], [488, 141]]) {
          rect(ctx, x - 8, y, 16, 24, "#263546");
          polygon(ctx, "#253243", [[x - 11, y], [x, y - 13], [x + 11, y]]);
          rect(ctx, x + 2, y + 5, 2, 4, "#e2a877");
        }
        rect(ctx, 140, 104, 1, 12, "#72848e");
        rect(ctx, 135, 108, 11, 1, "#72848e");
        rect(ctx, 0, 163, WIDTH, 1, "#7c9d9a73");
      }), 0.16],
      [layer(ctx => {
        brokenShip(ctx, 178, 198, 1, 1);
        brokenShip(ctx, 440, 186, 0.69, -1);
        for (const x of [52, 311, 344, 523]) {
          rect(ctx, x - 3, 186, 6, 46, "#202534");
          rect(ctx, x - 3, 186, 2, 43, "#5e5054");
          rect(ctx, x - 5, 191, 10, 4, "#796b66");
          rect(ctx, x - 3, 195, 6, 2, "#947b6c");
        }
        for (let i = 0; i < 24; i++) {
          const x = 8 + i * 73 % 558, y = 229 + i * 13 % 35;
          polygon(ctx, "#191f2b", [[x - 9, y + 4], [x - 3, y], [x + 4, y - 2], [x + 13, y + 4]]);
        }
      }), 0.43]
    ];
  }

  function harborWaves(ctx, camera, time) {
    for (let i = 0; i < 96; i++) {
      const y = 330 + (i * i * 17 + i * 29) % 209;
      const width = 13 + i * 23 % 60;
      const x = wrap(i * i * 37 + i * 149 - time * (30 + (y - 330) * 0.31) - camera * 0.32, 1084) - 84;
      const height = 1 + Math.floor((y - 330) / 85);
      const swell = Math.round(Math.sin(time * 1.8 + i * 0.7) * height);
      rect(ctx, x, y + swell + 3, width + 9, height * 2, "#142937");
      rect(ctx, x + 3, y + swell, width, height, i % 4 ? "#4a7883" : "#a1c7c7");
      rect(ctx, x + 8, y + swell + 2, width * 0.6, 1, "#628f98");
    }
  }

  function disk(ctx, x, y, radius, color) {
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
      rect(ctx, x - half, y + dy, half * 2 + 1, 1, color);
    }
  }

  function eclipsedObservatory() {
    return [
      [layer(ctx => {
        gradient(ctx, "#110e2a", "#675378");
        for (let i = 0; i < 137; i++) {
          const x = i * 131 % WIDTH, y = 7 + i * 43 % 183;
          rect(ctx, x, y, 1 + i % 2, 1, i % 5 ? "#aeb6e175" : "#eff1edcc");
          if (i % 13 === 0) rect(ctx, x, y - 2, 1, 5, "#b6c1ed99");
        }
        glow(ctx, 348, 81, 90, "#d078b065");
        glow(ctx, 348, 81, 58, "#ffb59d89");
        disk(ctx, 348, 81, 39, "#704768");
        disk(ctx, 348, 81, 37, "#d88caa");
        disk(ctx, 348, 81, 35, "#edaeaa");
        disk(ctx, 350, 79, 34, "#1c1831");
        rect(ctx, 319, 100, 5, 1, "#fff1d9");
        rect(ctx, 332, 112, 9, 1, "#ffdbba");
      }), 0.06],
      [layer(ctx => {
        mountainRange(ctx, [[0, 186], [83, 130], [147, 171], [220, 115], [293, 171],
          [415, 116], [472, 171], [535, 144], [WIDTH, 186]], "#413e5b", "#393754", "#8585a0");
        gradient(ctx, "#968ca500", "#aaa5bd48", 157, 238);
      }), 0.2],
      [layer(ctx => {
        for (const [x, top, half] of [[61, 121, 31], [230, 107, 50], [471, 143, 41]]) {
          const end = 235 + x % 15;
          rect(ctx, x - half + 3, top + half, half * 2 - 5, end - top - half, "#24253d");
          arch(ctx, x, top, half, top + half + 7, "#747a9c");
          arch(ctx, x, top + 3, half - 3, top + half + 6, "#37354d");
          arch(ctx, x, top + 6, Math.round(half * 0.61), top + half + 2, "#4d4768");
          arch(ctx, x, top + 7, 5, top + half + 4, "#d68994");
          rect(ctx, x - 1, top - 14, 3, 16, "#a09ab1");
          rect(ctx, x - 7, top - 10, 15, 2, "#a09ab1");
          for (const y of [top + half + 5, top + half + 15, end - 9]) {
            rect(ctx, x - half - 3, y, half * 2 + 7, 5, "#4d4763");
            rect(ctx, x - half - 3, y, half * 2 + 7, 1, "#9c96b1");
          }
          for (const dx of [-half * 0.61, 0, half * 0.61]) {
            arch(ctx, x + dx, top + half + 27, 7, end - 15, "#151a30");
            arch(ctx, x + dx, top + half + 31, 4, end - 20, "#8c697e");
            rect(ctx, x + dx, top + half + 37, 1, end - top - half - 55, "#31283f");
          }
        }
        polygon(ctx, "#28243d", [[294, 219], [321, 187], [366, 187], [388, 219], [388, HEIGHT], [294, HEIGHT]]);
        rect(ctx, 316, 189, 54, 2, "#a6a2bc");
        rect(ctx, 341, 171, 4, 18, "#a9a4bc");
        polygon(ctx, "#534965", [[327, 180], [342, 167], [359, 154], [364, 158], [344, 173], [333, 184]]);
        rect(ctx, 355, 154, 11, 3, "#bdacbe");
        for (let x = 0; x < WIDTH; x += 4) {
          const y = 244 + Math.sin(x * Math.PI / 72) * 5;
          rect(ctx, x, y, 4, HEIGHT - y, "#242c45");
          rect(ctx, x, y, 4, 1, "#9499b8");
        }
      }), 0.41]
    ];
  }

  function observatoryMeteors(ctx, camera, time) {
    for (let i = 0; i < 5; i++) {
      const age = wrap(time * (0.82 + i * 0.06) + i * 2.37 + 0.38, 6.7);
      if (age > 1.2) continue;
      const x = wrap(742 + i * 211 - age * 226 - camera * 0.09, 1100) - 20;
      const y = 53 + i * 51 % 122 + age * 85;
      for (let step = 17; step >= 0; step--) {
        const color = step < 3 ? "#fff0cd" : step < 9 ? "#efacc9" : "#b999d87d";
        rect(ctx, x + step * 4, y - step * 1.5, 4, step < 6 ? 2 : 1, color);
      }
      glow(ctx, x, y, 14, "#f9c5d08a");
    }
  }

  const towerSpeed = 0.36;
  const towerWindows = [79, 274, 485];

  function midnightTower() {
    return [
      [layer(ctx => masonry(ctx, ["#191728", "#302938", "#342c40", "#4c3f50"])), 0.12],
      [layer(ctx => {
        for (const x of towerWindows) {
          arch(ctx, x, 26, 43, 205, "#1b1728");
          arch(ctx, x, 30, 39, 201, "#786177");
          arch(ctx, x, 35, 34, 197, "#46627e");
          arch(ctx, x, 40, 29, 192, "#2a3858");
          arch(ctx, x + 12, 76, 11, 118, "#8297ae");
          arch(ctx, x + 12, 80, 8, 118, "#2a3858");
          for (let dx = -28; dx <= 28; dx++) {
            const y = 145 + Math.abs(dx + 5) % 17;
            rect(ctx, x + dx, y, 1, 192 - y, "#3b4f6e");
          }
          rect(ctx, x - 43, 194, 87, 3, "#826c7b");
          rect(ctx, x - 46, 197, 93, 5, "#3d3045");
          glow(ctx, x, 161, 48, "#849fe05b");
        }
        for (const x of [0, 182, 387, WIDTH]) column(ctx, x, 250, "#382c3f", "#624755");
        for (const y of [45, 211, 234]) {
          rect(ctx, 0, y, WIDTH, 4, "#4f3948");
          rect(ctx, 0, y, WIDTH, 1, "#8c625e");
          for (let x = 8; x < WIDTH; x += 19) rect(ctx, x, y + 1, 2, 2, "#a57763");
        }
      }), towerSpeed]
    ];
  }

  function gear(ctx, x, y, radius, angle) {
    const teeth = Math.round(radius / 1.8);
    for (let i = 0; i < teeth; i++) {
      const a = angle + i * Math.PI * 2 / teeth;
      const dx = Math.cos(a) * (radius + 1), dy = Math.sin(a) * (radius + 1);
      rect(ctx, x + dx - 3, y + dy - 3, 7, 7, "#3f2838");
      rect(ctx, x + dx - 4, y + dy - 4, 6, 6, "#ac765f");
    }
    disk(ctx, x, y, radius, "#a3725d");
    disk(ctx, x, y, radius - 3, "#5b3c4b");
    disk(ctx, x, y, radius - 7, "#242133");
    for (let arm = 0; arm < 5; arm++) {
      const a = angle + arm * Math.PI * 2 / 5;
      for (let step = 5; step < radius - 4; step += 2) {
        const sx = x + Math.cos(a) * step, sy = y + Math.sin(a) * step;
        rect(ctx, sx - 2, sy - 2, 5, 5, "#76515a");
        rect(ctx, sx - 2, sy - 2, 2, 2, "#af7c67");
      }
    }
    disk(ctx, x, y, 7, "#b48068");
    disk(ctx, x, y, 4, "#4b3546");
    rect(ctx, x - 1, y - 2, 2, 2, "#e0a779");
  }

  function clockFace(ctx, x, y) {
    glow(ctx, x, y, 76, "#f2a96558");
    disk(ctx, x, y, 45, "#1c182b");
    disk(ctx, x, y, 42, "#b28a72");
    disk(ctx, x, y, 39, "#634a54");
    disk(ctx, x, y, 35, "#ddc49b");
    disk(ctx, x, y, 30, "#c5a480");
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30;
      const dx = Math.sin(a) * 31, dy = -Math.cos(a) * 31;
      const size = i % 5 ? 1 : 3;
      rect(ctx, x + dx - Math.floor(size / 2), y + dy - Math.floor(size / 2), size, size, "#63424d");
    }
    for (const [angle, length, color] of [[-Math.PI / 30, 27, "#752e43"], [-Math.PI / 360, 17, "#262134"]]) {
      const tipX = x + Math.sin(angle) * length, tipY = y - Math.cos(angle) * length;
      polygon(ctx, color, [[tipX, tipY], [x - 2, y + 4], [x + 2, y + 4]]);
    }
    disk(ctx, x, y, 3, "#4d293d");
    rect(ctx, x - 22, y + 13, 45, 12, "#412938");
    rect(ctx, x - 22, y + 13, 45, 1, "#f0c48f");
    const digits = [
      ["111", "001", "111", "100", "111"], ["111", "001", "111", "001", "111"],
      ["1", "1", "0", "1", "1"], ["111", "100", "111", "001", "111"],
      ["111", "101", "111", "001", "111"]
    ];
    let left = x - 16;
    for (const digit of digits) {
      digit.forEach((row, dy) => [...row].forEach((pixel, dx) => {
        if (pixel === "1") rect(ctx, left + dx * 2, y + 15 + dy * 2, 2, 2, "#ffdfa1");
      }));
      left += digit[0].length * 2 + 2;
    }
  }

  function bell(ctx, x, y, time) {
    const swing = Math.round(Math.sin(time * 1.3) * 3);
    rect(ctx, x - 34, y - 7, 69, 7, "#332233");
    rect(ctx, x - 34, y - 7, 69, 2, "#a87969");
    rect(ctx, x - 3, y - 1, 7, 13, "#986956");
    polygon(ctx, "#472c41", [[x - 8, y + 7], [x + 8, y + 7], [x + swing + 14, y + 30],
      [x + swing + 22, y + 46], [x + swing - 22, y + 46], [x + swing - 14, y + 29]]);
    polygon(ctx, "#b17c59", [[x - 5, y + 9], [x + 6, y + 9], [x + swing + 10, y + 31],
      [x + swing + 18, y + 44], [x + swing - 20, y + 44], [x + swing - 11, y + 31]]);
    polygon(ctx, "#e0ad7b", [[x - 5, y + 10], [x, y + 10], [x + swing - 4, y + 29],
      [x + swing - 12, y + 42], [x + swing - 16, y + 42], [x + swing - 9, y + 28]]);
    rect(ctx, x + swing - 22, y + 44, 45, 4, "#e0aa7e");
    rect(ctx, x + swing - 20, y + 48, 41, 3, "#4c2c3d");
    rect(ctx, x + swing - 3, y + 51, 7, 5, "#bc8b6d");
  }

  function towerMechanism(ctx, camera, time) {
    const offset = -Math.round(wrap(camera * towerSpeed, WIDTH * 2));
    ctx.save();
    for (const left of [offset, offset + WIDTH * 2]) {
      if (left >= VIEW) continue;
      ctx.save();
      ctx.translate(left, 0);
      ctx.scale(2, 2);
      for (const center of towerWindows) {
        for (let i = 0; i < 31; i++) {
          const dx = wrap(i * 17 - time * (12 + i % 6), 55) - 27;
          const y = 40 + wrap(i * 31 + time * (8 + i % 9), 152);
          const archTop = 40 + Math.round(29 * 1.25 * (Math.abs(dx) / 29) ** 1.55);
          if (y > archTop + 2) {
            rect(ctx, center + dx, y, 1 + i % 2, 1, i % 4 ? "#b6cbe2a0" : "#f5e5ef");
          }
        }
        rect(ctx, center - 1, 86, 3, 107, "#47394e");
        rect(ctx, center - 28, 133, 57, 2, "#604b64");
      }
      for (const [x, y, radius, speed] of [[168, 101, 26, 0.34], [204, 134, 20, -0.44],
        [389, 147, 33, 0.22], [434, 177, 18, -0.4], [130, 195, 26, -0.33]]) {
        gear(ctx, x, y, radius, time * speed + x);
      }
      clockFace(ctx, 334, 104);
      bell(ctx, 334, 155, time);
      bell(ctx, 190, 181, time * 0.8 + 1);
      ctx.restore();
    }
    ctx.restore();
  }

  const buildStage = [null, swamp, crypt, mountain, castle, lanternForest, crystalMines,
    shipwreckHarbor, eclipsedObservatory, midnightTower];

  function draw(ctx, camera, time, index) {
    if (!buildStage[index]) return;
    const layers = cache[index] || (cache[index] = buildStage[index]());
    const motion = reduced ? 0 : time;
    const period = WIDTH * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const [i, [image, speed]] of layers.entries()) {
      if (i === 2 && index === 7) harborWaves(ctx, camera, motion);
      if (i === 1 && index === 8) observatoryMeteors(ctx, camera, motion);
      const x = -Math.round(wrap(camera * speed, period));
      ctx.drawImage(image, x, 0, period, HEIGHT * 2);
      if (x + period < VIEW) ctx.drawImage(image, x + period, 0, period, HEIGHT * 2);
    }
    if (index === 5) {
      const left = Math.round(wrap(camera * 0.47, period));
      for (const [x, y] of forestLanterns) {
        const flicker = Math.round(Math.sin(motion * 5 + x) * 2);
        for (const offset of [0, period]) {
          const screenX = x * 2 - left + offset;
          if (screenX < -60 || screenX > VIEW + 60) continue;
          ctx.save();
          ctx.translate(screenX, y * 2);
          ctx.scale(2, 2);
          lantern(ctx, 0, 0, flicker);
          ctx.restore();
        }
      }
    }
    if (index === 9) towerMechanism(ctx, camera, motion);
    if (index === 1) drawWater(ctx, camera, motion);
    if (index === 2 || index === 4) {
      const cryptStage = index === 2;
      const speed = cryptStage ? 0.37 : 0.33;
      const left = wrap(camera * speed, period);
      for (let i = 0; i < 9; i++) {
        const origin = cryptStage ? 192 + Math.floor(i / 3) * 384 + (i % 3 - 1) * 41 : 79 + i * 127;
        const x = wrap(origin - left + (cryptStage ? 0 : Math.sin(motion * 0.7 + i) * 9), period);
        const y = cryptStage ? 332 : 166 + i * 53 % 208 + 9 * Math.sin(motion * 1.25 + i);
        if (x < VIEW + 24) candle(ctx, x, y, motion, !cryptStage);
      }
      if (!cryptStage) {
        for (let i = 0; i < 3; i++) {
          const x = wrap(168 + i * 389 - camera * 0.42 + motion * (13 + i * 2), period) - 45;
          const y = 220 + i * 57 + Math.sin(motion * 1.15 + i * 3) * 23;
          if (x < VIEW + 44) ghost(ctx, x, y);
        }
      }
    }
    ctx.restore();
  }

  window.Scenery = { draw };
})();
