(function () {
  "use strict";

  function overlaps(a, b) {
    return a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;
  }

  function moveAndCollide(body, platforms, dt) {
    body.x += body.vx * dt;
    for (const platform of platforms) {
      if (!overlaps(body, platform)) continue;
      if (body.vx > 0) body.x = platform.x - body.w;
      else if (body.vx < 0) body.x = platform.x + platform.w;
      body.vx = 0;
    }

    body.grounded = false;
    body.y += body.vy * dt;
    for (const platform of platforms) {
      if (!overlaps(body, platform)) continue;
      if (body.vy > 0) {
        body.y = platform.y - body.h;
        body.vy = 0;
        body.grounded = true;
      } else if (body.vy < 0) {
        body.y = platform.y + platform.h;
        body.vy = 0;
      }
    }
  }

  window.Collision = { overlaps, moveAndCollide };
})();
