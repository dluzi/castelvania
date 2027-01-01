(function () {
  "use strict";

  window.addEventListener("DOMContentLoaded", () => {
    const loading = document.getElementById("loading");
    const canvas = document.getElementById("game");
    const game = new window.Game(canvas);
    loading.remove();
    game.start();
  });
})();
