(function () {
  "use strict";

  const WORLD_WIDTH = 2920;
  const FLOOR_Y = 480;
  const exit = { x: 2800, y: 350, w: 72, h: FLOOR_Y - 350 };
  const platforms = [
    { x: 0, y: FLOOR_Y, w: 560, h: 70 },
    { x: 650, y: FLOOR_Y, w: 450, h: 70 },
    { x: 1190, y: FLOOR_Y, w: 530, h: 70 },
    { x: 1810, y: FLOOR_Y, w: 440, h: 70 },
    { x: 2340, y: FLOOR_Y, w: 580, h: 70 },
    { x: 260, y: 390, w: 150, h: 24 },
    { x: 760, y: 360, w: 170, h: 24 },
    { x: 1000, y: 290, w: 120, h: 24 },
    { x: 1300, y: 380, w: 190, h: 24 },
    { x: 1580, y: 310, w: 120, h: 24 },
    { x: 1900, y: 370, w: 180, h: 24 },
    { x: 2160, y: 290, w: 120, h: 24 },
  ];
  const enemySpawns = [
    { type: "skeleton", x: 360, y: 434, minX: 120, maxX: 520 },
    { type: "bat", x: 790, y: 250, minX: 680, maxX: 1040 },
    { type: "skeleton", x: 1320, y: 334, minX: 1300, maxX: 1460 },
    { type: "skeleton", x: 1510, y: 434, minX: 1210, maxX: 1690 },
    { type: "bat", x: 1960, y: 250, minX: 1840, maxX: 2200 },
  ];
  const relicSpawns = [
    { x: 330, y: 350 }, { x: 1048, y: 250 },
    { x: 1630, y: 270 }, { x: 2205, y: 250 },
  ];
  const torches = [142, 510, 710, 1060, 1250, 1680, 1870, 2180, 2400, 2720];
  const { rect, glow } = window.Sprites;
  const stages = [
    { name: "Le mura maledette", boss: "knight", guardian: "Cavaliere corrotto",
      platforms, relicSpawns, enemySpawns },
    { name: "Palude delle anime", boss: "hydra", guardian: "Idra delle profondità",
      ledges: [[230, 370, 180], [740, 390, 160], [970, 320, 150], [1290, 360, 200],
        [1550, 280, 150], [1880, 380, 170], [2130, 350, 120]],
      foes: ["zombie", "wolf", "ghost", "zombie", "bat"] },
    { name: "Cripta dimenticata", boss: "king", guardian: "Re degli scheletri",
      ledges: [[300, 360, 160], [740, 370, 180], [990, 270, 130], [1270, 390, 200],
        [1560, 320, 150], [1900, 360, 170], [2140, 270, 130]],
      foes: ["ghost", "skeleton", "zombie", "wraith", "skeleton", "bat"] },
    { name: "Montagna eterna", boss: "frostwolf", guardian: "Lupo glaciale",
      ledges: [[245, 365, 170], [750, 370, 160], [990, 265, 140], [1290, 360, 190],
        [1550, 250, 160], [1880, 360, 180], [2130, 250, 140]],
      foes: ["wolf", "wolf", "bat", "wolf", "ghost", "bat"] },
    { name: "Castello infestato", boss: "specter", guardian: "Signore degli spettri",
      ledges: [[280, 380, 180], [740, 360, 170], [980, 280, 140], [1290, 380, 170],
        [1550, 270, 160], [1900, 380, 160], [2130, 280, 140]],
      foes: ["ghost", "wolf", "armoredZombie", "ghost", "skeleton", "bat", "wraith"] },
    { name: "Foresta delle Lanterne", boss: "lantern", guardian: "Custode delle lanterne",
      ledges: [[238, 372, 156], [708, 375, 165], [950, 285, 176], [1218, 380, 162],
        [1525, 293, 145], [1830, 375, 192], [2100, 286, 142]],
      foes: ["wolf", "ghost", "zombie", "wolf", "bat", "ghost"] },
    { name: "Miniere di Cristallo", boss: "crystal", guardian: "Colosso di cristallo",
      ledges: [[305, 378, 150], [780, 374, 138], [995, 262, 120], [1315, 362, 155],
        [1550, 247, 163], [1900, 374, 178], [2170, 264, 102]],
      foes: ["skeleton", "bat", "zombie", "ghost", "bat", "skeleton"] },
    { name: "Porto dei Relitti", boss: "captain", guardian: "Capitano del relitto",
      ledges: [[274, 386, 186], [700, 393, 212], [990, 307, 157], [1270, 370, 205],
        [1510, 323, 130], [1870, 385, 145], [2080, 309, 116]],
      foes: ["zombie", "skeleton", "ghost", "armoredZombie", "wraith", "bat", "skeleton"] },
    { name: "Osservatorio Eclissato", boss: "astronomer", guardian: "Astronomo dell’eclissi",
      ledges: [[210, 350, 137], [730, 350, 198], [978, 244, 142], [1205, 365, 190],
        [1490, 243, 169], [1840, 352, 189], [2090, 240, 160]],
      foes: ["ghost", "wolf", "ghost", "skeleton", "bat", "bat", "ghost"] },
    { name: "Torre della Mezzanotte", boss: "year2026", guardian: "2026 · L’Orologio di Fine Anno",
      ledges: [[270, 367, 164], [735, 375, 153], [971, 275, 144], [1280, 366, 174],
        [1550, 261, 144], [1880, 357, 155], [2120, 250, 144]],
      foes: ["skeleton", "ghost", "wolf", "ghost", "bat", "skeleton", "ghost"] }
  ];
  const patrols = [
    [360, 170, 545], [850, 655, 1090], [1500, 1370, 1700], [2030, 1820, 2240],
    [1010, 720, 1090], [1650, 1200, 1710], [2200, 1820, 2240]
  ];
  for (const stage of stages) {
    if (stage.ledges) {
      const ledges = stage.ledges.map(([x, y, w]) => ({ x, y, w, h: 24 }));
      stage.platforms = [...platforms.slice(0, 5), ...ledges];
      stage.relicSpawns = [0, 2, 4, 6].map(i => {
        const p = ledges[i];
        return { x: p.x + p.w / 2 - 10, y: p.y - 40 };
      });
      stage.enemySpawns = stage.foes.map((type, i) => {
        const [x, minX, maxX] = patrols[i];
        const y = { bat: 238, skeleton: 434, ghost: 320, wraith: 352 }[type] ?? FLOOR_Y;
        return { type, x, y, minX, maxX };
      });
    }
    const commonSpawns = stage.enemySpawns;
    const extraCount = Math.ceil(commonSpawns.length / 2);
    const extraSpawns = Array.from({ length: extraCount }, (_, i) => {
      // Spread reinforcements along the route using the existing patrol areas.
      const spawn = commonSpawns[Math.floor(i * commonSpawns.length / extraCount)];
      const offset = spawn.maxX - spawn.x >= 134 ? 84 : -84;
      return { ...spawn, x: spawn.x + offset };
    });
    const boss = { type: stage.boss, boss: true, x: 2650, y: 480, minX: 2340, maxX: 2780 };
    stage.enemySpawns = [...commonSpawns, boss];
    stage.secondPassSpawns = [...commonSpawns, ...extraSpawns, boss];
  }

  // Cache static scenery at one art pixel per two canvas pixels.
  function layer(width, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = 270;
    paint(canvas.getContext("2d"));
    return canvas;
  }

  const sky = layer(480, ctx => {
    const dusk = ctx.createLinearGradient(0, 0, 0, 238);
    dusk.addColorStop(0, "#0f1334");
    dusk.addColorStop(0.36, "#443c84");
    dusk.addColorStop(0.74, "#b46b96");
    dusk.addColorStop(1, "#ffc286");
    rect(ctx, 0, 0, 480, 270, dusk);
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 480;
      const y = Math.random() * 144;
      rect(ctx, x, y, 1, 1, i % 3 ? "#a49ad2" : "#fff4e1");
      if (i % 19 === 0) {
        rect(ctx, x - 1, y, 3, 1, "#f5d7ff99");
        rect(ctx, x, y - 2, 1, 5, "#f5d7ff99");
      }
    }
    glow(ctx, 363, 85, 117, "#ffa5baed");
    for (let y = -51; y <= 51; y++) {
      const r = Math.floor(Math.sqrt(51 ** 2 - y ** 2));
      rect(ctx, 363 - r, 85 + y, 2 * r + 1, 1, y < 10 ? "#ffefd1" : "#ffd5b7");
    }
    for (let i = 0; i < 85; i++) {
      const angle = i * 7;
      const r = Math.random() * 44;
      rect(ctx, 360 + Math.cos(angle) * r, 85 + Math.sin(angle) * r, 6, 2, "#eb97952e");
    }
  });

  const clouds = layer(560, ctx => {
    for (let i = 0; i < 16; i++) {
      const x = 50 + Math.random() * 460;
      const y = 36 + Math.random() * 115;
      for (let j = 0; j < 22; j++) {
        rect(ctx, x - Math.random() * 50, y + Math.random() * 12, 12 + Math.random() * 36, 2, "#75518444");
      }
    }
  });

  const hills = layer(640, ctx => {
    for (let i = 0; i < 2; i++) {
      for (let x = 0; x < 640; x++) {
        const y = 145 + 27 * i + Math.sin(x * Math.PI / 80 + i) * 20 +
          Math.cos(x * Math.PI / 32) * 8 + Math.random() * 4;
        rect(ctx, x, y, 1, 140, i ? "#483969" : "#655085");
      }
    }
  });

  function spire(ctx, x, top, width, color) {
    const base = top + width * 2;
    rect(ctx, x, base, width, 250 - base, color);
    rect(ctx, x, base, 3, 180, "#71639366");
    rect(ctx, x - 2, base, width + 4, 3, "#110f29");
    rect(ctx, x + width / 2, top - 9, 1, 12, color);
    rect(ctx, x + width / 2 - 2, top - 6, 5, 1, color);
    for (let i = 0; i < width * 2; i++) {
      const r = Math.floor(i * 0.28);
      rect(ctx, x + width / 2 - r, top + i, 2 * r + 1, 1, "#18162f");
      rect(ctx, x + width / 2 - r, top + i, 1, 1, "#815a82");
    }
    for (let y = base + 9; y < 200; y += 20) {
      for (let dx = 4; dx < width - 3; dx += 6) {
        const lit = Math.random() < 0.47;
        rect(ctx, x + dx, y, 2, 8, lit ? "#f29a66" : "#100f26");
        if (lit) {
          rect(ctx, x + dx, y + 2, 1, 5, "#ffdfa0");
          glow(ctx, x + dx, y + 4, 8, "#ff82584d");
        }
      }
    }
  }

  const castle = layer(550, ctx => {
    for (let x = 0; x < 550; x += 29) spire(ctx, x, 107 + Math.random() * 70, 14, "#38305b");
    rect(ctx, 255, 129, 165, 122, "#282246");
    for (let x = 255; x < 420; x += 8) rect(ctx, x, 125, 5, 5, "#282246");
    for (const [x, top, width] of [[268, 78, 17], [310, 63, 19], [334, 25, 30],
      [371, 60, 15], [397, 83, 19], [292, 92, 24], [351, 83, 24], [420, 114, 15]]) {
      spire(ctx, x, top, width, "#201c40");
    }
    for (let x = 0; x < 550; x++) {
      const y = 200 - Math.max(0, 52 - Math.abs(x - 343) / 2) + Math.random() * 7;
      rect(ctx, x, y, 1, 120, "#18162f");
    }
    const mist = ctx.createLinearGradient(0, 153, 0, 236);
    mist.addColorStop(0, "#a078bc00");
    mist.addColorStop(1, "#926997");
    rect(ctx, 0, 152, 550, 118, mist);
  });

  const trees = layer(540, ctx => {
    for (let i = 0; i < 95; i++) {
      const x = Math.random() * 540;
      const y = 158 + Math.random() * 72;
      for (let j = 0; j < 270 - y; j++) {
        const r = (j % 13) * 0.4 + j * 0.11 + Math.random() * 2;
        rect(ctx, x - r, y + j, r * 2, 1, i < 50 ? "#332954" : "#191831");
      }
    }
  });

  const gallery = layer(480, ctx => {
    for (const x of [58, 240, 422]) {
      for (let i = -52; i <= 52; i++) {
        const top = 30 + Math.floor((i / 52) ** 2 * 68);
        rect(ctx, x + i, top, 1, 240 - top, "#1e1934");
        if (Math.abs(i) < 47) rect(ctx, x + i, top + 8, 1, 232 - top, "#453455");
        if (Math.abs(i) < 38) rect(ctx, x + i, top + 19, 1, 221 - top, "#201b38");
        if (Math.abs(i) < 29 && i % 14 !== 0) {
          for (let y = top + 27; y < 173; y++) {
            if ((i + y) % 14 && (i - y) % 14) {
              rect(ctx, x + i, y, 1, 1, Math.abs(i) < 14 ? "#804063" : "#434780");
            }
          }
        }
      }
      glow(ctx, x, 119, 56, "#e7719344");
      rect(ctx, x - 33, 173, 66, 5, "#594465");
      for (const side of [-1, 1]) {
        const edge = x + side * 43;
        rect(ctx, edge - 5, 99, 10, 141, "#302844");
        rect(ctx, edge - 4, 99, 2, 141, "#594464");
        for (const y of [95, 102, 213, 220]) rect(ctx, edge - 8, y, 16, 4, "#554462");
        for (let y = 0; y < 95; y += 6) {
          rect(ctx, edge - 1, y, 3, 5, "#181329");
          rect(ctx, edge, y + 1, 1, 3, "#67516a");
          rect(ctx, edge, y + 5, 1, 1, "#181329");
        }
      }
      // Stone guardian on a plinth beneath each window.
      rect(ctx, x - 13, 213, 26, 27, "#302740");
      rect(ctx, x - 16, 211, 32, 3, "#605269");
      rect(ctx, x - 4, 178, 8, 9, "#655977");
      rect(ctx, x - 8, 187, 16, 24, "#493d5d");
      rect(ctx, x - 9, 186, 18, 3, "#70627c");
      rect(ctx, x - 1, 189, 2, 22, "#82768b");
      rect(ctx, x - 6, 194, 12, 2, "#82768b");
    }
  });

  function drawBackground(ctx, camera, time) {
    ctx.drawImage(sky, 0, 0, 960, 540);
    function scroll(image, speed, drift = 0) {
      const width = image.width * 2;
      const x = -Math.round((camera * speed + time * drift) % width);
      ctx.drawImage(image, x, 0, width, 540);
      if (x + width < 960) ctx.drawImage(image, x + width, 0, width, 540);
    }
    scroll(clouds, 0.06, 6);
    scroll(hills, 0.12);
    scroll(castle, 0.26);
    scroll(trees, 0.55);
    if (camera > 1000) ctx.drawImage(gallery, 1960 - Math.round(camera), 0, 960, 540);
    for (let i = 0; i < 8; i++) {
      const x = 510 + i * 31 - (time * 18 + camera * 0.1) % 1150;
      const y = 135 + 34 * Math.sin(time * 0.9 + i);
      const wing = 3 * Math.sin(time * 12 + i);
      rect(ctx, x, y, 4, 3, "#15132d");
      rect(ctx, x - 4, y + wing, 4, 2, "#15132d");
      rect(ctx, x + 4, y + wing, 4, 2, "#15132d");
    }
  }

  const masonry = stages.map((stage, index) => layer(WORLD_WIDTH / 2, ctx => {
    for (const p of stage.platforms) {
      ctx.save();
      ctx.translate(p.x / 2, p.y / 2);
      ctx.beginPath();
      ctx.rect(0, 0, p.w / 2, p.h / 2);
      ctx.clip();
      rect(ctx, 0, 0, p.w / 2, p.h / 2, "#0d0d21");
      for (let row = 0; row < 5; row++) {
        for (let x = -12 * (row % 2); x < p.w / 2; x += 24) {
          const y = 3 + row * 9;
          rect(ctx, x, y, 23, 8, Math.random() < 0.4 ? "#292640" : "#342e4e");
          rect(ctx, x + 1, y, 21, 1, "#514564");
          rect(ctx, x, y + 7, 23, 1, "#1a182e");
          rect(ctx, x + Math.random() * 15, y + 3, 5, 2, "#24213e");
          for (let i = 0; i < 5; i++) rect(ctx, x + 8 + (i % 3), y + i, 1, 1, "#19172c");
        }
      }
      for (let x = 0; x < p.w / 2; x += 12) {
        rect(ctx, x, 0, 12, 3, "#796985");
        rect(ctx, x, 0, 11, 1, "#d1b29e");
        if ([1, 5, 7].includes(index)) {
          rect(ctx, x, 0, 11, 7, "#714534");
          rect(ctx, x, 0, 11, 1, "#eba96d");
          rect(ctx, x + 1, 3, 8, 1, "#4e3126");
          rect(ctx, x + 2, 6, 2, 5, "#41724c");
        } else if (index === 3 || index === 8) {
          rect(ctx, x, 0, 12, 4, "#9ad7f8");
          rect(ctx, x, 0, 12, 2, "#f4fbff");
          rect(ctx, x + 4, 4, 2, 2 + Math.random() * 5, "#a8e3ff");
        } else if (index === 4 || index === 9) {
          rect(ctx, x, 0, 12, 4, "#862442");
          rect(ctx, x, 0, 10, 1, "#eda953");
        } else if (index === 6) {
          rect(ctx, x + 2, 0, 5, 2, "#c5aff4");
          rect(ctx, x + 6, 3, 3, 4, "#7951a2");
        } else if (Math.random() < 0.35) {
          rect(ctx, x, 1, 8, 3, "#386064");
          rect(ctx, x + 2, 1, 2, Math.random() * 9, "#508077");
        }
      }
      ctx.restore();
    }
  }));

  function drawPlatforms(ctx, camera, time, index = 0) {
    ctx.drawImage(masonry[index], -Math.round(camera), 0, WORLD_WIDTH, 540);
    if ([1, 3, 7, 8].includes(index)) return;
    for (const worldX of torches) {
      const x = worldX - camera;
      if (x < -100 || x > 1060) continue;
      rect(ctx, x - 4, 426, 8, 54, "#151228");
      rect(ctx, x - 2, 426, 2, 54, "#945854");
      for (const y of [426, 432, 469, 474]) rect(ctx, x - 8, y, 16, 3, "#c08756");
      glow(ctx, x, 414, 104 + 8 * Math.sin(time * 14), "#ff7a2599");
      for (let j = 0; j < 13; j++) {
        const offset = Math.sin(j / 3 + time * 10 + worldX) * j / 3;
        rect(ctx, x + offset - 9 + j * 0.6, 424 - j * 2, 18 - j * 1.25, 3, j < 6 ? "#ffaf36" : "#ff5a25");
        if (j < 9) rect(ctx, x + offset - 5 + j / 2, 424 - j * 2, 10 - j, 3, "#ffffb9");
      }
    }
  }

  function drawExit(ctx, camera, open, time) {
    const x = exit.x + exit.w / 2 - camera;
    if (x > 1070) return;
    for (let i = -44; i <= 44; i += 2) {
      const y = 324 + Math.round(i * i / 55);
      rect(ctx, x + i, y, 2, 480 - y, "#6e6079");
      if (Math.abs(i) < 36) rect(ctx, x + i, y + 10, 2, 470 - y, open ? "#183449" : "#170f23");
    }
    if (!open) {
      for (let i = -30; i <= 30; i += 10) rect(ctx, x + i, 354, 4, 126, "#583046");
      rect(ctx, x - 34, 410, 68, 6, "#a06c51");
      return;
    }
    glow(ctx, x, 409, 112, "#4cffeeac");
    for (let i = 0; i < 100; i++) {
      const angle = i * 0.22 + time * 4;
      rect(ctx, x + Math.sin(angle) * i * 0.32, 410 + Math.cos(angle) * i * 0.65, 4, 4, "#baffdf");
    }
  }

  window.Level = { WORLD_WIDTH, FLOOR_Y, stages, torches, exit,
    drawBackground, drawPlatforms, drawExit };
})();
