(function () {
  "use strict";

  const ink = "#100e24";
  const gold = "#edb451";
  const light = "#fff2bf";
  const steel = "#97b9dc";
  const shadow = "#42466f";
  const colors = {
    X: ink, g: gold, y: light, s: steel, b: shadow, w: "#edfaff",
    r: "#bb234b", p: "#ff5363", d: "#631335", t: "#52ecc6",
    m: "#38547a", v: "#915078", a: "#592d62"
  };

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pixelArt(rows, palette = colors) {
    const image = document.createElement("canvas");
    image.width = Math.max(...rows.map(row => row.length));
    image.height = rows.length;
    const ctx = image.getContext("2d");
    rows.forEach((row, y) => {
      [...row].forEach((key, x) => {
        if (palette[key]) rect(ctx, x, y, 1, 1, palette[key]);
      });
    });
    return image;
  }

  const knightRows = [
    "    XXXXXXX", "   XbgssswgX", "  XbsswwwsssX", "  XmsbssbgXX",
    " XmbsbbXygX", " XbbmXXgyyyX", "  XbXyyyXXtX", "  XXgyyyyyX",
    " XrrpggggyX", "XdrprrrrddrX", "XrdgddggggdX", "XgswgbswssbgX",
    "XbssbgswssbsX", "XmbbXbgsbbgX", " XbdXmbsgsmX", " XgsXbmssmbX",
    " XmbXgggyggX", " XggXddrgddX", "  XXbrdrdrsbX", "   XsbbXbbbX"
  ];
  const faces = {
    beard: ["   XXXXXXXX", "  XhhhhhhhhX", " XhhhhhhhhhX", " XhhyyyyyyyX",
      " XhhyyyXytX", "  XhhyyyyyX", "  XhhyhhhhX", "   XhhhhhX"],
    crest: ["     XgX", "    XgggX", "   XgsgXXX", "  XbssssssX",
      "  XbsXyyyX", "  XbXyXytX", "  XbXyyyyX", "   XXyyyX"],
    band: ["    XXXXXX", "   XhhhhhhX", "  XhhhhhhhhX", " XppprrrrrX",
      " XhhyyyXytX", "  XhyyyyyyX", "  XhyyyyyX", "   XyyyyX"],
    bun: ["     XXX", "  XXXhhhX", " XhhhhhXXX", " XhhhhhhhhX",
      " XhhyyygyyX", " XhXyyXytX", " XhXyyyyyX", " XXgXyyyX"],
    tuft: ["    X X", "   XhXhXXX", "  XhhhhhhhX", "  XhhyyyyyX",
      "  XhyyXyXX", "  XhyyyyyX", "   XyyyyX", "    XXXX"],
    braid: ["   XXXXXXX", "  XhhhhhhhX", " XhhhhhhhhhX", " XhhyyyyyyX",
      " XhXyyXytX", " XhXyyyyyX", " XXhXyyyX", "  XgXXXX"],
    bob: ["    XXXXXX", "   XhhhhhhX", "  XhhhhhhhhX", " XhhyyhyyyyX",
      " XhyhyyXytX", " XhXyyyyyyX", " XhXyyyyyX", "  XgXyyyX"],
    hood: ["     XXXXX", "   XXrssssX", "  XrrrsrrsX", " XrrrXyyyyX",
      " XrrXyyXytX", " XrrXyyyyyX", " XrXyyyyyX", " XXgXyyyX"]
  };
  const heroArt = new Map(Heroes.map(hero => {
    const rows = faces[hero.style] ? [...faces[hero.style], ...knightRows.slice(8)] : knightRows;
    const [d, r, p] = hero.cape;
    return [hero, pixelArt(rows, { ...colors, d, r, p, h: hero.hair })];
  }));
  const skull = pixelArt([
    "  XXXXXXX", " XsswwwwwX", "XbswwwwwwsX", "XbswswwwwsX",
    "XbswXXwwXXX", " XssXtXwXtX", " XbswwsXwsX", "  XbXswwwwX",
    "   XsXsXsX", "    XssssX"
  ]);
  const bat = pixelArt([
    "X       X","XvX   XvX","XavXXXvaX"," XaaavaX"," XpXvXpX",
    " XryXyrX","  XvvvX","  XwXwX","   XaX","    X"
  ]);
  const heart = pixelArt([
    " XX   XX ", "XppX XprX", "XpyrprrrX", "XprrrrrdX", "XrrrrrddX",
    " XrrrddX ", "  XrddX  ", "   XdX   ", "    X    "
  ]);
  const seal = pixelArt([
    "     y", "    gyg", "   ggtgg", "  ygtttgy", " ggtwttmgg", "ygttwmtmmgy",
    " ggtmtmmgg", "  ygmtmgy", "   ggtgg", "    gyg", "     y"
  ]);

  function glow(ctx, x, y, radius, color) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, "transparent");
    ctx.fillStyle = halo;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function limb(ctx, x, y, endX, endY, color, width) {
    const steps = Math.max(1, Math.abs(endX - x), Math.abs(endY - y));
    for (let i = 0; i <= steps; i++) {
      rect(ctx, x + (endX - x) * i / steps, y + (endY - y) * i / steps, width, width, color);
    }
  }

  const poses = { idle: 6, run: 8, jump: 4, fall: 3, attack: 6, hurt: 3, death: 8 };
  const rates = { idle: 6, run: 14, jump: 10, fall: 9, attack: 34, hurt: 18, death: 12 };

  const masterHead = pixelArt([
    "    XXXXXXX", "  XXhhhssssXX", " XhssssssssssX", " XssssssssssddX",
    "XsssssssssssddX", "XssssssddsssddX", "XssdwwswwdddsaX",
    "XssRRRRRRRRRdsX", "XsdRGgRRGgRXsX", " XdRGGRsGGRdX",
    "  XdRRsdsRRX", "  XdwwwswwwX", " XdwwdmmwwdX",
    " XdWdXmmXdWX", "  XXwwWWWwwX", "   XwWWWWwX", "    XwwwwX",
    "      XXX"
  ], {
    X: "#241427", h: "#fff1bd", s: "#f9bd87", d: "#c77553",
    a: "#a44c47", R: "#dd3435", G: "#277a40", g: "#a9e878",
    w: "#e0e0e9", W: "#fffef5", m: "#8a283e"
  });

  // Build the two silhouettes once at native pixel resolution.
  function bakeMaster(releasing) {
    const image = document.createElement("canvas");
    image.width = 46;
    image.height = 36;
    const ctx = image.getContext("2d");
    const outline = "#241427";
    const skin = "#f5b17d";
    const deepSkin = "#bb654f";
    const skinLight = "#ffe3aa";
    const cloth = "#69469d";
    const darkCloth = "#392853";

    function shape(color, points) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fill();
    }

    shape(outline, [[11,22],[27,22],[33,28],[35,33],[38,34],[38,36],[28,36],[26,32],
      [22,29],[16,30],[12,34],[11,36],[1,36],[1,33],[5,31],[7,25]]);
    shape(cloth, [[11,24],[26,24],[32,29],[33,33],[28,33],[25,29],[20,27],[15,29],[11,33],[6,32],[8,26]]);
    shape(darkCloth, [[7,29],[12,31],[18,27],[20,25],[22,28],[26,31],[32,32],[33,34],[28,34],
      [24,30],[21,29],[16,30],[12,34],[7,33]]);
    rect(ctx, 2, 34, 8, 1, "#8971bb");
    rect(ctx, 29, 34, 8, 1, "#8971bb");
    shape("#a683d4", [[9,26],[12,24],[18,24],[14,26],[11,29],[8,29]]);
    shape("#a683d4", [[24,25],[28,26],[31,29],[29,29],[26,27],[23,27]]);

    shape(outline, [[7,10],[11,7],[17,7],[23,10],[29,10],[33,15],[31,19],
      [27,23],[23,25],[12,25],[8,22],[5,17],[5,13]]);
    shape(skin, [[7,12],[12,9],[18,9],[24,12],[29,12],[31,15],[29,19],[25,23],[14,24],[9,21],[7,17]]);
    shape(deepSkin, [[7,16],[10,18],[14,19],[18,18],[22,19],[28,16],[29,19],[25,23],
      [12,23],[9,21]]);
    shape(skinLight, [[9,12],[12,10],[16,10],[18,12],[17,15],[15,16],[11,15],[9,14]]);
    rect(ctx, 14, 22, 14, 3, outline);
    rect(ctx, 14, 22, 14, 2, "#fff0cd");
    shape("#fff4db", [[24,23],[28,23],[32,25],[35,26],[34,28],[30,27],[27,25],[24,26]]);

    if (releasing) {
      shape(outline, [[15,16],[20,13],[26,13],[35,11],[39,11],[43,9],[45,10],[46,14],
        [43,16],[46,17],[45,20],[40,20],[36,19],[29,21],[21,23],[17,22],[15,20]]);
      shape(skin, [[17,17],[21,14],[27,14],[35,12],[40,12],[44,10],[45,13],[41,16],
        [45,17],[44,19],[40,19],[36,18],[28,20],[21,22],[18,21]]);
      shape(skinLight, [[19,17],[23,15],[28,15],[35,13],[39,13],[42,12],[41,14],[31,17],[24,18],[20,20]]);
      shape(deepSkin, [[22,21],[29,19],[36,16],[40,17],[37,18],[28,20]]);
    } else {
      shape(outline, [[9,12],[14,10],[20,12],[24,16],[28,14],[31,12],[36,12],[38,15],
        [35,17],[38,19],[38,22],[33,23],[29,22],[23,24],[17,22],[11,20],[8,17]]);
      shape(skin, [[10,13],[14,11],[19,13],[22,17],[27,17],[31,13],[35,13],[37,15],
        [33,17],[37,19],[37,21],[33,22],[28,21],[23,23],[17,21],[12,19],[10,17]]);
      shape(deepSkin, [[15,17],[18,18],[23,20],[29,19],[33,19],[32,21],[23,23],[18,21],[14,19]]);
      shape(skinLight, [[11,13],[14,12],[17,13],[19,15],[17,17],[13,16],[11,16]]);
      rect(ctx, 32, 13, 3, 2, skinLight);
      rect(ctx, 33, 19, 3, 2, skinLight);
    }
    ctx.drawImage(masterHead, releasing ? 10 : 14, 0);
    return image;
  }

  const masterCharge = bakeMaster(false);
  const masterRelease = bakeMaster(true);

  function drawMaster(ctx, player, camera, form, time) {
    const releasing = form === "release";
    const pulse = Math.round((Math.sin(time * 24) + 1) * 2);
    ctx.save();
    ctx.translate(Math.round(player.x - camera + 16), Math.round(player.y + player.h));
    ctx.scale(player.facing * 2, 2);
    const hands = releasing ? 27 : 19;
    const orbY = releasing ? -21 : -18;
    glow(ctx, hands, orbY, 16 + pulse, releasing ? "#68ceff7a" : "#44ceffaa");
    ctx.drawImage(releasing ? masterRelease : masterCharge, -17, -36);
    const radius = (releasing ? 3 : 5) + pulse;
    for (let y = -radius; y <= radius; y++) {
      const width = Math.floor(Math.sqrt(radius * radius - y * y));
      rect(ctx, hands - width, orbY + y, 2 * width + 1, 1, "#55dfff");
      if (width > 2) rect(ctx, hands - width + 2, orbY + y, 2 * width - 3, 1, "#edffff");
    }
    for (const [x, y] of [[-8,-7], [8,-7], [9,4], [-6,7]]) {
      rect(ctx, hands + x, orbY + y, 2, 1 + pulse % 2, "#bcf9ff");
    }
    ctx.restore();
  }

  function drawHero(ctx, player, camera, waveForm, time) {
    if (waveForm) {
      drawMaster(ctx, player, camera, waveForm, time);
      return;
    }
    const { pose, poseTime, facing } = player;
    const count = poses[pose];
    const index = Math.floor(poseTime * rates[pose]);
    const frame = pose === "idle" || pose === "run" ? index % count : Math.min(index, count - 1);
    const phase = frame * Math.PI * 2 / count;
    const stride = pose === "run" ? Math.round(Math.sin(phase) * 5) : 0;
    const airborne = pose === "jump" || pose === "fall";
    const bob = Math.round(Math.cos(phase) * (pose === "run" ? 2 : 1));
    ctx.save();
    ctx.translate(Math.round(player.x - camera + 16), Math.round(player.y + 48));
    ctx.scale(facing * 2, 2);
    const hero = player.hero || Heroes[0];
    if (hero.child) ctx.scale(0.86, 0.87);
    if (pose === "death") ctx.rotate(-frame * Math.PI / 14);
    if (pose === "hurt") ctx.rotate(-0.24 + frame * 0.08);
    for (const side of [-1, 1]) {
      const foot = side * (3 + stride);
      const lift = airborne ? (side === 1 ? 5 : 1) : Math.max(0, side * stride);
      limb(ctx, side - 2, -8, foot - 2, -4 - lift, ink, 4);
      limb(ctx, side - 1, -8, foot - 1, -4 - lift, side === 1 ? steel : shadow, 2);
      rect(ctx, foot - 2, -4 - lift, 4, 1, gold);
      rect(ctx, foot - 2, -2 - lift, 5, 2, ink);
    }
    ctx.translate(pose === "attack" ? 2 : 0, -25 + bob);
    for (let i = 0; i < 15; i++) {
      const wave = Math.round(2 * Math.sin(phase - i * 0.45));
      const x = -5 - Math.round(i * (pose === "idle" ? 0.45 : 0.9));
      const y = 9 + i + wave - (airborne ? i : 0);
      rect(ctx, x, y, 7, 2, hero.cape[0]);
      rect(ctx, x, y, 3, 1, hero.cape[1]);
      rect(ctx, x, y, 1, 1, hero.cape[2]);
      rect(ctx, x - 2, 4 + wave, 3, 1, i % 3 ? hero.cape[0] : hero.cape[1]);
    }
    ctx.drawImage(heroArt.get(hero), -7, 0);
    ctx.translate(6, 14);
    if (pose === "attack") {
      ctx.rotate([-0.55, -0.32, -0.12, 0, 0.17, 0.34][frame]);
      for (let i = 0; i < 9; i++) {
        rect(ctx, 16 - Math.floor(i * i / 10), -i, 3, 1, `rgba(146,230,255,${0.85 - i / 12})`);
      }
    } else {
      ctx.rotate(0.78 + bob * 0.04);
    }
    rect(ctx, -2, -1, 6, 2, "#723949");
    rect(ctx, 3, -1, 13, 2, steel);
    rect(ctx, 3, -1, 14, 1, "#ffffff");
    rect(ctx, 2, -3, 1, 6, gold);
    rect(ctx, 1, -1, 2, 2, light);
    ctx.restore();
  }

  function drawSkeleton(ctx, x, y, facing, flash, frame) {
    ctx.save();
    ctx.translate(Math.round(x + 15), Math.round(y));
    ctx.scale(facing * 2, 2);
    const bone = flash ? "#fff" : "#d7dbdc";
    const stride = [0, 2, 3, 1, 0, -2, -3, -1][frame % 8];
    for (const side of [-1, 1]) {
      const foot = side * (2 + stride);
      limb(ctx, side, 16, foot, 21, bone, 1);
      rect(ctx, foot, 21, 3, 2, steel);
      limb(ctx, side * 4, 10, side * 6 - stride, 16, bone, 1);
      rect(ctx, side * 6 - stride, 16, 2, 2, steel);
    }
    rect(ctx, -1, 8, 2, 9, steel);
    rect(ctx, -4, 9, 9, 2, "#882749");
    for (let i = 0; i < 3; i++) rect(ctx, i - 4, 11 + i * 2, 9 - i * 2, 1, bone);
    ctx.drawImage(skull, -4, Math.abs(stride) > 1 ? 0 : -1);
    if (flash) rect(ctx, -3, 0, 9, 10, "#fff");
    ctx.restore();
  }

  function drawBat(ctx, x, y, facing, flash, frame) {
    ctx.save();
    ctx.translate(Math.round(x + 15), Math.round(y + 10));
    ctx.scale(facing * 2, 2);
    const lift = [-7, -4, 0, 5, 3, -2][frame % 6];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const top = Math.round(lift * i / 9 - Math.sin(i / 3) * 3);
        rect(ctx, side * (3 + i), top, 1, 7 - i / 2 + i % 3, "#582458");
        rect(ctx, side * (3 + i), top, 1, 1, flash ? light : "#ce6190");
      }
    }
    ctx.drawImage(bat, -4, -5);
    ctx.restore();
  }

  function drawRelic(ctx, x, y, time) {
    const top = Math.round(y + Math.sin(time * 4) * 4);
    glow(ctx, x + 10, top + 10, 35, "#52ecc693");
    ctx.drawImage(seal, Math.round(x), top, 22, 22);
    for (let i = 0; i < 4; i++) {
      const angle = time * 2 + i * Math.PI / 2;
      rect(ctx, x + 10 + Math.cos(angle) * 17, top + 10 + Math.sin(angle) * 17, 2, 2, light);
    }
  }

  window.Sprites = { rect, glow, drawHero, drawSkeleton, drawBat, drawRelic, heart, seal, heroArt };
})();
