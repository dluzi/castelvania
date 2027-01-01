(function () {
  "use strict";

  const { rect } = window.Sprites;
  const palette = {
    X: "#151127", W: "#f4faff", B: "#414263", b: "#7c8bab", s: "#bacde2",
    T: "#245775", t: "#439db6", C: "#89e3ed", c: "#d1fcff",
    P: "#462451", p: "#82518f", l: "#c487c6",
    R: "#551735", r: "#9b2c4f", m: "#f35a66",
    G: "#35473d", g: "#59794c", e: "#96ae66",
    A: "#714729", a: "#b5814b", Y: "#f5d17b", O: "#f39145", d: "#342338"
  };

  const art = {
    ghost: [
      "      XXX", "    XXttCXX", "   XttCCCccX", "  XtCCccccWcX",
      " XtCccccWWWWcX", " XtCccWWXcXWcX", " XTtccWWCcCWcX", " XTttCccWXXcX",
      "  XTttCCcccX", "X  XTttCCCCtX", "XtXXXTTtCCttX", " XtCCttTTttX",
      "  XttCCtTTX", "   XTttTTX", "  XttTXXX", " XttTX", "  XXX"
    ],
    wraith: [
      "       XX", "     XXPlXX", "   XXPlpPlpX", "  XPplpppPlpX",
      "  XlpPXXXXXpX", " XPlpXcXdCXpX", " XlpPXdddddXPX", " XpPPlXXcXXplX",
      " XPpPlplPlpPlX", "XPlpPplPlpppPX", "XppplpPPPPlplpX", " XXplPPPlllPXX",
      "   XPPlppPX", "    XPlplX", "  XXlpPXX", "   XXX"
    ],
    wolf: [
      "              XX  X", "   XXX       XaXXaX", " XXAAAAXXXXXXaaAAaX",
      "XAaaaaaaaAAAaaaaAYaX", "XAaAAAAAAaaAAAAAAaAAX", " XXAAAAaaAXXXXAAeWsX",
      "  XAAAAAAAAaX XXXXWsX", " XXAaXXAAaaX      XX", "XAAaX  XAaX",
      "XAAX    XAAX", "XssX    XssX"
    ],
    zombie: [
      "      XXXXX", "    XXGegeeX", "   XGgggeeeeX", "   XGgggeeXXX",
      "   XGgggeXeWX", "    XGggeeegX", "    XGGgXXXX", "   XPrrgX",
      "  XPrRrrrX   XXX", " XPrRRrmmXXXXggX", " XPrrRRRrggggeX",
      " XPRrrRRrXXXXX", " XPrrRRRX", " XPRRRrRX", "  XXPBPBX",
      "   XBbbBX", "   XBXXbX", "   XBXXBX", "  XBXXBPX", "  XbbXXbbX"
    ],
    armoredZombie: [
      "     XXXXXXXX", "    XBBbbbBsBX", "   XBBsbsbsBsBX", "   XBBBbgggBBBX",
      "   XBsGeXmXeBX", "   XXsGggegBXX", "    XXgggXXX",
      "  XXBssBsBBsBXX", " XBBsBssBsBBsBBX", "XBsbXBAaAsBXBBX",
      " XBBXBsYssBXggXX", " XBgXBBBBBssgggX", " XggXBBBBbsXXXX",
      " XXX XAAaAYX", "     XBBbBsX", "    XBBXBBsX", "    XBsXXBsX",
      "   XBBX XXBsX", "   XssX  XbsbX", "   XXXX  XXXXX"
    ],
    knight: [
      "         XX         XX", "        XrrX       XsWX", "       XrmmrX      XsWX",
      "      XXrRXX       XsWX", "     XBsbbbsX      XsWX", "     XssWsssBX     XsWX",
      "     XBBbbbsBX     XsWX", "     XbmsXmsBX     XsWX", "    XXbBBssbBX    XYaYX",
      "  XXRRXXBBBBX   XXAXXX", " XrRXXsssbXbbbXXXbbX", " XrXsYsbsbbXbssbbX",
      " XRXsYssbssXXbBX", " XRXYYYYYssBXrRX", " XRXbYbssbsBXrrRX",
      " XRrXbYssbbXrRrrX", " XRrRXbbBXrbBrRX", " XRRRRXXXbbBssX",
      " XRRRmXBsBXsbBX", " XRRrXXBbBXbBBX", " XRRXXbbBX XbsbX",
      " XXX XBsBX XbBBX", "    XbssBX XbbssX", "    XXXXX  XXXXXX"
    ],
    hydra: [
      "   XX              XX", "  XgXXX    XX     XeXXX", " XGgeegX  XgXXX   XgeegXX",
      " XGGgeYeX XgeegXX XGggeYeX", "  XXGggsX XGgeYeX  XXGgWXX", "    XgWX  XGgsWsX   XgeX",
      "    XGeX   XXgXX    XGgX", "    XGegX   XGeX   XGgX", "X   XGegX   XGgX  XGegX",
      "XgX  XGegX  XGegXXXGegX", "XGgXXGgeegXXGgggegeeX", " XGggggeeeeGgeegggX",
      "  XXGGggggeeeggeeeX", "    XXGGggegegggeggX", "    XGGggeeggGegegX",
      "    XGgXXGGgGXGGgX", "   XGgX  XXXX XGgX", "   XggsX      XggsX"
    ],
    king: [
      "      XX   X            X", "      XYX XYYX  X      XCX", "      XYaXYaaYXYX     XcCcX",
      "      XYAYaYaYaaX      XCX", "      XXYaYaYaYXX      XYX", "       XssWssbX        XYX",
      "       XsXmXmsX      XXXaX", "      XXssXXssXX   XXaYYaX", "   XXXrrXsbsXrrrXXXYaYXaX",
      "  XmrXmrRRRRmrrmXYYaaXXaX", " XmrXWspYYCYspWXXaaaX XYaX", " XrXWspPaYYaPsWXaaX   XYaX",
      " XRrXsPYYYaPsXRX      XYaX", " XRmrXPAAYaPXXrX      XYaX", " XRRrXPaYYaPXrrRX     XYaX",
      " XRRmXPaYYaPXmrrX     XYaX", " XRRXPaYaaPaPXRrrX    XYaX", " XRXPaYYaPYaaPXrrX    XYaX",
      " XRXPaYaPYaYaPXRRX    XYaX", " XRXPaYaPaYYaPXRrX    XXX", " XRXPYYaPaYaPaPXRRX",
      " XRXaYYYaaYYaaYXRRX", " XXYYYYaaaaaYYYYXXXX", "  XXXXXXXXXXXXXXX"
    ],
    frostwolf: [
      "                X     XX", "       XX  X   XCX   XcCX", "   X  XcCXXCX XtCCXXXCcX",
      " XCX XcCccCccXXCtCcCCcCX", "XcCXXcCCCctCCCCCCttCcCcCX", "XCtCCccCTttCccCCtCCtCccmCX",
      " XTttCTCTttctCtTTtCccCcCcCX", "  XTTTTttCtttttCTTctttXXccX",
      "   XTTTttTCtCCTttCttCtX XWX", "    XTttXXtCtCttCCTttX  XX",
      "    XTtX  XTTtttcTttX", "   XTtX    XXXXXCttX", "  XTtX        XTtX",
      " XTcCX        XTtX", " XtCCX        XtcCX", "  XXX         XtCCX"
    ],
    specter: [
      "          X", "      X  XlX      XX", "      XpXXPlX  XXXCCX", "     XPplppX  XtCccCX",
      "    XPlpPPPlX  XCCCX", "   XPplXXPXpX   XtX", "   XPlXCXcXpX   XtX",
      " XXPppXCCCXPpXX XtX", "XPpPPPpXcXXlPpXXCtX", "XPlppPPpXXlPPPtCtX",
      " XPplPPplpPppXCtX", "  XPplpplPPPX XtX", "   XPPplPPpPX XtX", "  XPPpplPPPpX XtX",
      " XPPplPplPPX XtX", "XPPPlPPplPPX XtX", "XPPlPPplPPX  XtX",
      " XlPPplPPX   XX", "  XplPPX", " XplPPX", " XlPPX", "  XXX"
    ],
    lantern: [
      "       XXXXX", "     XXRRrrXX", "    XRRrrrmmrX", "   XRRrmrRrmmX",
      "  XXRRrXXXXrrX", " XRRrrXOYOXXrXX", " XRRrrXYWWYXrrrX",
      "  XRrrXAYYAXrrX", "   XRrrXXXXXrrX  XX", "   XRrrRrrrRrrXXXaX",
      "  XRrRRrrRRRrXXaaX", "  XRrrRRrRRrX   XXYXX",
      " XRrRRRRRRrrX   XYWYX", " XRrrrrRRRrRX   XYOWX",
      " XRrrRRRRrrRX   XYOYX", " XRRRRrrRRRrX   XXaXX",
      " XRRRrrRRRrrX    XXX", " XXRRRRRRRrRXX",
      "  XRRRRRRRRRRX", "   XXXXX XXXXXX"
    ],
    crystal: [
      "          X", "         XcX    X", "    X   XCWcX  XlX", "   XcX XtCccCXXlplX",
      "  XCccXXCccccXlplpX", " XTtCccXtcCcCXXplpX", " XtCCcCXCCTCtXpPpX",
      "  XttCtXttTtCXpPXX", " XXXXXXTCcCCTXXlXpX", "XlppXTXmCcCXmXplplX",
      "XppXXTTTCccTTXXpPpX", "XpX XTXCCcCTXX XpX", "XX  XTCccCcCX  XX",
      "   XtCXccCcXTX", "   XTCXXXXXcCX", "  XTCtX   XtCtX",
      "  XTCcX   XtCcX", " XTCccX   XCCccX", " XXXXXXX  XXXXXXX"
    ],
    captain: [
      "          XXXXX", "       XXXBbsssXXX", "   XXXXXBBbbBBbbBX",
      "   XBbbbbbBBYsBBbBBX", "    XXXXXXYWsYXXXXX", "       XWWsXWWX",
      "       XWsWmWsX", "       XsWsWX  X XX", "    XXXTTsWsTTXXXssX",
      "   XTtTXaYaYaaXtTbsX", "  XTtTXXTYtYTXXXbbsX", " XTTTXXTaTaTTX  XsX",
      "  XTaX XTYtYTX   XX", "   XX  XTTTTTX", "      XTtaYatTX",
      "     XTtTaYaTTTX", "     XTTTTXTTTTX", "    XTtTX XTTTTX",
      "    XBbX   XBbX", "   XBBbX   XBBbX", "   XXXXX   XXXXX"
    ],
    astronomer: [
      "    X              X", "   XcX            XYX", "  XcCcX    X     XYWYX",
      "   XcX    XlX     XYX", "    X    XplpX     X", "        XpYlppX",
      "       XplPppplX", "       XplXPXppX", "      XplXCXClppX",
      "     XXpPPsYsPPppXX", "    XlpplPsYsPlppllX", "  XXPlPllppPppllPlPXX",
      " XCPPPllPPPpPPPllPPPCX", " XXcXXPPPppPppPPPXXcXX",
      "   X   XPpYpYpPX   X", "      XPpPPpPpPPX", "     XPlPPPpPPpPPX",
      "    XPPpPlPPPPlpPPX", "     XXXlPPPPPlXXX", "         XXXXX"
    ],
    year2026: [
      "        XXX    XXX", "      XXYaYX  XYaYXX", "     XYaOaYXXXXYaOaYX",
      "     XXYaYXXaaXXYaYXX", "       XXaaYYYYaaXX",
      "     XXaYYaaaaaaYYaXX", "    XaYYaXdddddXaYYaX",
      "   XaYaXdddddddddXaYaX", "   XaYXdddddddddddXYaX",
      "  XaYaXdXXdddddXXdXaYaX", "  XaYaXdOmdddddOmdaYaYX",
      "  XaYaXdWYdddddWYdXaYaX", "  XaYaXdddddddddddXaYaX",
      "  XaYaXdddddddddddXaYaX", "   XaYXdddXXXdddXYaX",
      " XAAaYYaXdddddXaYYaAAX", "XaaAXaYYaXXXXXaYYaXAaaX",
      "XOaAXXXaYYYYYYaXXXAaOX", "XXaAXXaaaaaaaaaaXXAaXX",
      "  XAXaXXXXXXXXXXaXAX", "  XXXaXddddddddddXaXXX",
      "     XaXddddddddXaX", "     XaaXXXXXXXXaaX", "     XXaaaaaaaaaaXX",
      "      XYaaXXaaYX", "     XYaYaXXaYaYX", "    XAaaYaXXaYaaAX",
      "    XXXXXXX XXXXXX"
    ]
  };

  function bake(rows, flash) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(...rows.map(row => row.length));
    canvas.height = rows.length;
    const ctx = canvas.getContext("2d");
    rows.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (palette[pixel]) rect(ctx, x, y, 1, 1, flash && pixel !== "X" ? palette.W : palette[pixel]);
      });
    });
    return canvas;
  }

  const sprites = Object.fromEntries(Object.entries(art).map(([type, rows]) =>
    [type, { normal: bake(rows, false), flash: bake(rows, true) }]));

  const yearDigits = [
    ["111", "001", "111", "100", "111"],
    ["111", "101", "101", "101", "111"],
    ["111", "001", "111", "100", "111"],
    ["111", "100", "111", "101", "111"]
  ];

  function clockHand(ctx, y, angle, length, color, width) {
    for (let r = 0; r <= length; r += 2) {
      rect(ctx, Math.round(Math.cos(angle) * r) - 1, Math.round(y + Math.sin(angle) * r) - 1,
        width, width, color);
    }
  }

  function drawClock(ctx, enemy) {
    const { time, phase, bossPhase } = enemy;
    const color = [palette.Y, palette.O, palette.m][bossPhase - 1];
    const dial = -66;
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      rect(ctx, Math.round(24 * Math.cos(angle)) - 1, Math.round(dial + 25 * Math.sin(angle)) - 1,
        i % 3 ? 2 : 4, i % 3 ? 2 : 4, color);
    }
    const winding = phase === "windup";
    const angle = winding ? enemy.clockAim : Math.floor(time * (3 + bossPhase * 2)) * Math.PI / 6;
    clockHand(ctx, dial, angle - Math.PI / 3, 14, palette.a, 3);
    clockHand(ctx, dial, angle, winding ? 32 : 21, winding ? palette.W : color, winding ? 4 : 3);
    rect(ctx, -3, dial - 3, 6, 6, palette.Y);

    rect(ctx, -29, -40, 58, 20, palette.X);
    rect(ctx, -29, -40, 58, 2, palette.a);
    rect(ctx, -29, -22, 58, 2, palette.a);
    yearDigits.forEach((digit, n) => {
      digit.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] === "1") rect(ctx, -23 + n * 12 + x * 3, -38 + y * 3, 3, 3, color);
        }
      });
    });

    if (!winding) return;
    const spark = 3 + Math.floor((1 - enemy.timer / enemy.clockWindup) * 5);
    for (const { dx, dy, angle } of enemy.clockVolley) {
      const x = Math.round(dx);
      const y = Math.round(dy);
      rect(ctx, x - spark, y - 2, spark * 2 + 1, 5, color);
      rect(ctx, x - 2, y - spark, 5, spark * 2 + 1, color);
      rect(ctx, x - 2, y - 2, 5, 5, palette.W);
      for (let r = 12; r <= 32; r += 10) {
        rect(ctx, Math.round(dx + Math.cos(angle) * r) - 1,
          Math.round(dy + Math.sin(angle) * r) - 1, 3, 3, color);
      }
    }
  }

  function draw(ctx, enemy, cameraX) {
    const { type, x, y, w, h, facing, phase, time, flashTime, frozen } = enemy;
    const clock = type === "year2026";
    const floating = ["ghost", "wraith", "specter", "astronomer"].includes(type);
    const bodyHeight = enemy.stats.h;
    const stride = phase === "move" && !clock ? Math.round(Math.sin(time * 13) * 2) : 0;
    const crouch = phase === "windup" && (type === "wolf" || type === "frostwolf") ? 5 : 0;
    const sprite = sprites[type] || sprites.zombie;
    const image = flashTime > 0 ? sprite.flash : sprite.normal;
    const rows = Math.max(1, Math.ceil(image.height * h / bodyHeight));
    const left = -w / 2;
    const top = -h - stride + crouch;
    const visibleHeight = Math.max(1, h + stride - crouch);

    ctx.save();
    ctx.translate(Math.round(x + w / 2 - cameraX), Math.round(y + h));
    if (!clock) ctx.scale(facing, 1);
    if (floating) {
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 5; i++) {
        const drift = (time * (24 + i * 3) + i * 11) % 35;
        rect(ctx, left + 14 - drift, -12 - (i * 11 % bodyHeight), 2 + i % 2, 2, palette[i % 2 ? "C" : "l"]);
      }
      ctx.globalAlpha = 0.9;
    }
    ctx.drawImage(image, 0, 0, image.width, rows, left, top, w, visibleHeight);
    ctx.globalAlpha = 1;
    if (clock) drawClock(ctx, enemy);
    else if (phase === "windup") {
      const spark = 2 + Math.floor(time * 16) % 4;
      const color = ["frostwolf", "specter", "crystal", "astronomer"].includes(type) ? palette.c : palette.Y;
      rect(ctx, w * 0.26 - spark, -h * 0.58, spark * 2 + 1, 2, color);
      rect(ctx, w * 0.26, -h * 0.58 - spark, 2, spark * 2 + 1, color);
    }
    if (frozen > 0) {
      for (let i = 0; i < 4; i++) {
        const px = left + w * (i + 1) / 5;
        rect(ctx, px, -4 - (i % 2) * 5, 2, 5, palette.C);
        rect(ctx, px - 1, -2 - (i % 2) * 5, 4, 1, palette.c);
      }
    }
    ctx.restore();
  }

  window.Monsters = { draw };
})();
