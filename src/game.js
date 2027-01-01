(function () {
  "use strict";

  const PASSES_PER_STAGE = 2;
  const LAST_STEP = Level.stages.length * PASSES_PER_STAGE - 1;
  const PROGRESS_PREFIX = "castelvania-unlocked-step-";

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.shell = canvas.closest(".game-shell");
      this.fullscreenTarget = canvas.closest(".canvas-wrap");
      this.touchLayout = window.matchMedia("(any-pointer: coarse)");
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;
      this.keys = {};
      this.activeInputs = new Map();
      this.state = "title";
      this.cameraX = 0;
      this.time = 0;
      this.lastTime = 0;
      this.hitStop = 0;
      this.audio = new window.Soundtrack();
      this.unlocked = this.loadProgress();
      this.step = this.unlocked;
      this.score = 0;
      this.entryScore = 0;
      this.entrySupply = { ammo: 0, mana: 0 };
      this.hero = Heroes[0];
      this.heroPicker = document.querySelector("#hero-picker");
      for (const hero of Heroes) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-pressed", String(hero === this.hero));
        const portrait = document.createElement("img");
        const image = document.createElement("canvas");
        image.width = 13;
        image.height = 12;
        image.getContext("2d").drawImage(Sprites.heroArt.get(hero), 0, 0);
        portrait.src = image.toDataURL();
        portrait.alt = "";
        button.append(portrait, hero.name);
        button.onclick = () => {
          this.hero = hero;
          this.heroPicker.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
          button.setAttribute("aria-pressed", "true");
          this.canvas.focus({ preventScroll: true });
        };
        this.heroPicker.append(button);
      }
      this.bindInput();
      this.reset();
    }

    get index() {
      return Math.floor(this.step / PASSES_PER_STAGE);
    }

    get pass() {
      return this.step % PASSES_PER_STAGE + 1;
    }

    bindInput() {
      this.canvas.addEventListener("click", () => {
        this.canvas.focus({ preventScroll: true });
        if (this.state !== "paused") this.audio.unlock();
        this.confirm();
      });
      document.querySelector("#fullscreen").onclick = () => this.fullscreen();
      window.addEventListener("keydown", (event) => {
        if (event.code === "KeyM") {
          if (!event.repeat) this.audio.toggle();
          return;
        }
        if (event.target.matches?.("input, button") &&
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Space"].includes(event.code)) return;
        const blocked = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"];
        if (blocked.includes(event.code)) event.preventDefault();
        this.pressInput(event.code, event.code, event.repeat);
      });
      window.addEventListener("keyup", event => this.releaseInput(event.code));
      window.addEventListener("blur", () => this.clearInputs());
      this.bindTouchControls();
      for (const element of document.querySelectorAll(".mixer input, .mixer button")) {
        element.addEventListener("pointerup", () => this.canvas.focus({ preventScroll: true }));
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.clearInputs();
          this.audio.ctx?.suspend();
        }
        else if (this.state !== "paused") this.audio.ctx?.resume().catch(() => {});
      });
    }

    bindTouchControls() {
      const menu = document.querySelector("#touch-menu");
      menu?.addEventListener("click", () => {
        menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
      });
      const heldCodes = ["ArrowLeft", "ArrowRight", "ArrowUp", "KeyJ", "KeyK", "KeyL"];
      for (const button of document.querySelectorAll("#touch-controls button[data-code]")) {
        const code = button.dataset.code;
        const held = heldCodes.includes(code);

        button.addEventListener("pointerdown", event => {
          if (event.button !== 0) return;
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          if (held) this.pressInput(code, event.pointerId);
        });
        button.addEventListener("pointerup", event => {
          if (held) {
            this.releaseInput(event.pointerId);
          } else if (button.hasPointerCapture(event.pointerId) &&
              button.contains(document.elementFromPoint(event.clientX, event.clientY))) {
            // A tap on a second finger need not generate a click.
            this.activate(code);
          }
        });
        for (const type of ["pointercancel", "lostpointercapture"]) {
          button.addEventListener(type, event => this.releaseInput(event.pointerId, true));
        }
        button.addEventListener("click", event => {
          if (event.detail !== 0) return;
          this.pressInput(code, button);
          this.releaseInput(button);
        });
      }
    }

    pressInput(code, source, repeat = false) {
      const alreadyHeld = this.keys[code];
      this.activeInputs.set(source, code);
      this.keys[code] = true;
      if (!alreadyHeld && !repeat) this.activate(code);
    }

    releaseInput(source, canceled = false) {
      const code = this.activeInputs.get(source);
      if (!this.activeInputs.delete(source)) return;
      if ([...this.activeInputs.values()].includes(code)) return;
      this.keys[code] = false;
      if (canceled) this.combat.charges.delete(code);
      else if (this.state === "playing") this.combat.release(code, this);
    }

    clearInputs() {
      this.activeInputs.clear();
      this.keys = {};
      this.combat.charges.clear();
      this.player.attackBuffered = false;
    }

    activate(code) {
      if (this.state !== "paused") this.audio.unlock();
      if (code === "KeyF") this.fullscreen();
      if (code === "KeyP") {
        this.togglePause();
        return;
      }
      if (this.state === "title" && (code === "ArrowLeft" || code === "ArrowRight")) {
        this.step = Math.max(0, Math.min(this.unlocked, this.step + (code === "ArrowRight" ? 1 : -1)));
        this.reset();
      }
      if (this.state === "playing" && ["Space", "KeyW", "ArrowUp"].includes(code)) {
        this.player.jumpBuffer = 0.1;
      }
      if (this.state === "playing") {
        if (code === "KeyJ") this.player.attackBuffered = true;
        this.combat.input(code, this);
      }
      if (code === "KeyR") this.begin();
      if (code === "Enter" || code === "Space") this.confirm();
    }

    loadProgress() {
      try {
        const legacyIndex = Number(localStorage.getItem("castelvania-unlocked"));
        const legacyStep = Number.isInteger(legacyIndex) && legacyIndex >= 0 && legacyIndex < Level.stages.length
          ? legacyIndex * PASSES_PER_STAGE
          : 0;
        for (let step = LAST_STEP; step > legacyStep; step--) {
          if (localStorage.getItem(`${PROGRESS_PREFIX}${step}`) === "1") return step;
        }
        return legacyStep;
      } catch {
        return 0;
      }
    }

    unlockNext() {
      if (this.step < this.unlocked) return;
      const nextStep = this.step + 1;
      this.unlocked = Math.max(nextStep, this.loadProgress());
      try {
        // Separate keys prevent an older tab from overwriting a later unlock.
        if (this.unlocked === nextStep) localStorage.setItem(`${PROGRESS_PREFIX}${nextStep}`, "1");
      } catch {
        // Keep unlocked passes available for this session.
      }
    }

    fullscreen() {
      const change = document.fullscreenElement ? document.exitFullscreen?.() : this.fullscreenTarget.requestFullscreen?.();
      change?.catch(() => {});
      this.canvas.focus({ preventScroll: true });
    }

    togglePause() {
      if (this.state !== "playing" && this.state !== "paused") return;
      this.clearInputs();
      this.state = this.state === "playing" ? "paused" : "playing";
      this.audio.paused = this.state === "paused";
      const ctx = this.audio.ctx;
      if (ctx) (this.state === "paused" ? ctx.suspend() : ctx.resume()).catch(() => {});
    }

    confirm() {
      if (this.state === "paused") this.togglePause();
      else if (this.state === "cleared") {
        this.step++;
        this.entryScore = this.score;
        this.entrySupply = { ammo: this.combat.ammo, mana: this.combat.mana };
        this.begin();
      } else if (this.state === "won") {
        if (document.fullscreenElement === this.fullscreenTarget) this.fullscreen();
        this.clearInputs();
        this.state = "title";
        this.shell.classList.add("is-title");
        this.heroPicker.hidden = false;
        this.step = 0;
        this.entryScore = 0;
        this.entrySupply = { ammo: 0, mana: 0 };
        this.reset();
      } else if (this.state === "title" || this.state === "lost") this.begin(this.state === "lost");
    }

    begin(fromCheckpoint = false) {
      if (this.state === "title" && !document.fullscreenElement) this.fullscreen();
      const checkpoint = fromCheckpoint ? this.checkpoint : null;
      this.reset();
      if (checkpoint) {
        Object.assign(this.player, { x: checkpoint.x, y: checkpoint.y });
        this.safeX = checkpoint.x;
        this.safeY = checkpoint.y;
        this.cameraX = Math.min(this.player.x - 340, Level.WORLD_WIDTH - 960);
        this.checkpoint = checkpoint;
        this.collected = checkpoint.seals.filter(Boolean).length;
        this.relics.forEach((relic, index) => { relic.taken = checkpoint.seals[index]; });
        this.score = checkpoint.score;
        this.enemies.forEach((enemy, index) => { enemy.alive = checkpoint.alive[index]; });
        this.combat.crates.forEach((crate, index) => { crate.broken = checkpoint.crates[index]; });
        this.combat.ammo = checkpoint.ammo;
        this.combat.mana = checkpoint.mana;
        this.combat.pickups = checkpoint.pickups.slice();
      }
      this.clearInputs();
      this.state = "playing";
      this.shell.classList.remove("is-title");
      this.heroPicker.hidden = true;
      this.audio.paused = false;
      this.audio.unlock();
      this.audio.restart();
      this.audio.effect("seal");
    }

    reset() {
      this.player = new window.Player(this.hero);
      this.dialogue = new window.Dialogue(this.hero);
      this.stage = Level.stages[this.index];
      const spawns = this.pass === 1 ? this.stage.enemySpawns : this.stage.secondPassSpawns;
      this.enemies = spawns.map(spawn => new window.Enemy(spawn));
      this.boss = this.enemies.find(enemy => enemy.boss);
      this.relics = this.stage.relicSpawns.map((spawn) => ({ ...spawn, w: 20, h: 20, taken: false }));
      this.combat = new window.Combat();
      Object.assign(this.combat, this.entrySupply);
      this.combat.drop("ammo", 137, 462, 5);
      this.combat.drop("mana", 163, 462, 50);
      this.combat.drop("mana", 2390, 462, 50);
      this.checkpoint = null;
      this.cameraX = 0;
      this.collected = 0;
      this.messageTime = 3;
      this.effects = new window.Effects();
      this.hitStop = 0;
      this.nextStorm = this.time + 12;
      this.safeX = 72;
      this.safeY = 432;
      this.score = this.entryScore;
    }

    start() {
      requestAnimationFrame((time) => this.loop(time));
    }

    loop(timestamp) {
      const dt = Math.min((timestamp - this.lastTime) / 1000 || 0, 1 / 30);
      this.lastTime = timestamp;
      if (this.state === "paused") {
        this.draw();
        requestAnimationFrame(time => this.loop(time));
        return;
      }
      this.time += dt;
      this.effects.update(dt);

      if (this.hitStop > 0) this.hitStop -= dt;
      else if (this.state === "playing") this.update(dt);
      if (this.state === "won" || this.state === "cleared") {
        this.dialogue.tick(dt);
      }
      if (this.state === "lost") this.player.poseTime += dt;
      const nearby = this.enemies.some(enemy => enemy.alive && enemy.type === "bat" &&
        Math.abs(enemy.x - this.player.x) < 180);
      this.audio.update(this.state, this.collected, this.player.x, nearby, this.index, this.bossBattle);
      this.draw();
      requestAnimationFrame((time) => this.loop(time));
    }

    damage(fromX) {
      if (!this.player.takeDamage(fromX)) return;
      this.effects.red = 0.23;
      this.effects.shake = 6;
      this.audio.effect("hurt");
    }

    get bossBattle() {
      return this.boss.alive && this.player.x >= 2340;
    }

    get portalOpen() {
      return !this.boss.alive && this.collected === this.relics.length;
    }

    strike(enemy, damage) {
      if (!enemy.alive) return;
      enemy.hit(damage);
      this.audio.effect("hit");
      this.effects.burst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 3, ["#fff8be", "#ff9b42"], 12, 130);
      if (enemy.alive) return;
      const sounds = { skeleton: "bones", wraith: "ghost", armoredZombie: "zombie" };
      const sound = enemy.boss ? "boss" : sounds[enemy.type] || enemy.type;
      this.audio.effect(sound);
      this.effects.burst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, ["#e2d3e9", "#a389cb"], 30, 190);
      this.score += enemy.boss ? 1000 : 100;
      if (!enemy.boss) {
        const surface = this.stage.platforms.find(p => enemy.x + enemy.w / 2 >= p.x &&
          enemy.x + enemy.w / 2 < p.x + p.w && p.y >= enemy.y + enemy.h - 4);
        const floating = ["ghost", "wraith", "bat"].includes(enemy.type);
        if (surface) this.combat.drop(floating ? "mana" : "ammo",
          enemy.x + enemy.w / 2 - 7, surface.y - 18, floating ? 20 : 2);
      }
      if (this.portalOpen) this.audio.effect("portal");
    }

    update(dt) {
      const hero = this.player;
      const grounded = hero.grounded;
      const previousAttack = hero.attackTime;
      const step = Math.floor(hero.walkTime * 4);
      this.player.update(dt, this.keys, this.stage.platforms);
      if (hero.attackTime > previousAttack) this.audio.effect("slash");
      if ((grounded && hero.vy < 0) || (!grounded && hero.grounded)) {
        this.audio.effect(grounded ? "jump" : "land");
        this.effects.burst(hero.x + 16, hero.y + 46, ["#a692a3", "#716583"], 9, 66);
      } else if (hero.grounded && step !== Math.floor(hero.walkTime * 4)) {
        this.audio.effect("step");
      }
      if (hero.grounded && this.stage.platforms.some(p => hero.x >= p.x && hero.x + hero.w <= p.x + p.w &&
        hero.y + hero.h === p.y)) {
        this.safeX = hero.x;
        this.safeY = hero.y;
      }
      if ([0, 4, 7].includes(this.index) && this.time >= this.nextStorm) {
        this.effects.storm = 0.24;
        this.audio.effect("thunder");
        this.nextStorm = this.time + 14 + Math.random() * 8;
      }
      this.messageTime = Math.max(0, this.messageTime - dt);

      if (hero.y > ([1, 7].includes(this.index) ? 510 : 600)) {
        this.damage(this.player.x);
        if (this.player.health > 0) {
          this.player.x = this.safeX;
          this.player.y = this.safeY;
          this.player.vx = 0;
          this.player.vy = 0;
        }
      }

      const attack = this.player.attackBox();
      for (const enemy of this.enemies) {
        enemy.update(dt, hero, (x, y, vx, vy) => this.combat.hostile(x, y, vx, vy),
          () => this.audio.effect("chime"));
        if (!enemy.alive) continue;
        if (enemy.burn > 0) {
          enemy.burn -= dt;
          if (enemy.burn <= 0) this.strike(enemy, 1);
          if (!enemy.alive) continue;
        }
        if (attack && enemy.lastSwing !== hero.swing && window.Collision.overlaps(attack, enemy)) {
          enemy.lastSwing = hero.swing;
          this.strike(enemy, 1);
          if (enemy.legacy) enemy.vx += hero.facing * 55;
          this.hitStop = 0.035;
          this.effects.shake = 3;
        }
        if (enemy.alive && enemy.phase !== "buried" && window.Collision.overlaps(hero, enemy)) {
          this.damage(enemy.x + enemy.w / 2);
        }
      }
      this.combat.update(dt, this);
      this.dialogue.update(dt, hero, this.enemies, this.boss, this.stage.guardian, this.bossBattle);

      for (const relic of this.relics) {
        if (!relic.taken && window.Collision.overlaps(this.player, relic)) {
          relic.taken = true;
          this.collected += 1;
          this.score += 250;
          this.effects.burst(relic.x + 10, relic.y + 10, ["#ffd873", "#fffac4", "#60efc6"], 36, 195);
          this.audio.effect("seal");
          if (this.portalOpen) this.audio.effect("portal");
          this.player.health = Math.min(this.player.maxHealth, this.player.health + 1);
        }
      }

      if (!this.checkpoint && hero.health > 0 && hero.x >= 1190 && hero.x < 1400 && hero.grounded) {
        this.checkpoint = {
          x: 1225, y: 432, seals: this.relics.map(relic => relic.taken), score: this.score,
          alive: this.enemies.map(enemy => enemy.alive), crates: this.combat.crates.map(crate => crate.broken),
          ammo: this.combat.ammo, mana: this.combat.mana, pickups: this.combat.pickups.slice()
        };
        this.audio.effect("checkpoint");
        this.effects.burst(1240, 429, ["#60efc6", "#fffac4"], 24, 90);
      }

      if (this.player.health <= 0) {
        this.state = "lost";
        hero.pose = "death";
        hero.poseTime = 0;
        hero.invulnerable = 0;
      } else if (this.portalOpen && hero.x + hero.w > Level.exit.x &&
        hero.y < Level.FLOOR_Y && hero.y + hero.h > Level.exit.y) {
        this.state = this.step === LAST_STEP ? "won" : "cleared";
        if (this.state === "cleared") this.unlockNext();
      }

      const targetCamera = this.player.x - 340;
      this.cameraX += (targetCamera - this.cameraX) * Math.min(1, dt * 5);
      this.cameraX = Math.max(0, Math.min(this.cameraX, window.Level.WORLD_WIDTH - 960));
    }

    draw() {
      const ctx = this.ctx;
      const touch = this.touchLayout.matches;
      ctx.save();
      this.effects.shakeCamera(ctx);
      if (this.index === 0) Level.drawBackground(ctx, this.cameraX, this.time);
      else Scenery.draw(ctx, this.cameraX, this.time, this.index);
      if (this.state === "title") {
        ctx.restore();
        this.effects.draw(ctx, 0, this.time, this.index);
        const selection = `${this.stage.name.toUpperCase()} · ${this.pass}/${PASSES_PER_STAGE}`;
        this.drawOverlay(ctx, "Castelvania", touch ? "TOCCA AVANTI PER INIZIARE" : "INVIO  /  SPAZIO  PER INIZIARE", selection);
        if (this.unlocked > 0) this.text(ctx, "←  SCEGLI PASSAGGIO  →", 292, 429, 17, "#fff1c8");
        return;
      }
      Level.drawPlatforms(ctx, this.cameraX, this.time, this.index);
      Level.drawExit(ctx, this.cameraX, this.portalOpen, this.time);
      const marker = 1240 - this.cameraX;
      if (marker > -40 && marker < 1000) {
        const color = this.checkpoint ? "#63ffd5" : "#c4a681";
        Sprites.rect(ctx, marker - 9, 476, 18, 4, "#56465c");
        Sprites.rect(ctx, marker - 2, 438, 4, 38, "#80718f");
        Sprites.glow(ctx, marker, 434, 30, `${color}aa`);
        for (let i = -7; i <= 7; i++) {
          Sprites.rect(ctx, marker + i, 426 + Math.abs(i), 1, 16 - 2 * Math.abs(i), color);
        }
      }

      for (const relic of this.relics) {
        if (!relic.taken) window.Sprites.drawRelic(ctx, relic.x - this.cameraX, relic.y, this.time);
      }
      for (const enemy of this.enemies) enemy.draw(ctx, this.cameraX);
      const hero = this.player;
      const ground = this.stage.platforms.filter(p => hero.x + 16 >= p.x && hero.x + 16 <= p.x + p.w &&
        p.y >= hero.y + hero.h).sort((a, b) => a.y - b.y)[0];
      if (ground) {
        const radius = Math.max(4, 18 - (ground.y - hero.y - hero.h) / 12);
        Sprites.rect(ctx, hero.x + 16 - this.cameraX - radius, ground.y - 2, 2 * radius, 4, "#0c0a1bbb");
      }
      const waveForm = this.state !== "lost" && this.combat.waveForm;
      if (!waveForm) this.player.draw(ctx, this.cameraX, false, this.time);
      this.combat.draw(ctx, this.cameraX, this.time);
      if (waveForm) this.player.draw(ctx, this.cameraX, waveForm, this.time);
      this.effects.draw(ctx, this.cameraX, this.time, this.index);
      ctx.restore();
      this.drawHud(ctx);

      const next = touch ? "AVANTI" : "INVIO";
      if (this.state === "won") this.drawOverlay(ctx, "Castello liberato", `${next}  PER RICOMINCIARE`, "LA MALEDIZIONE È SPEZZATA");
      if (this.state === "cleared") {
        const firstPass = this.pass === 1;
        this.drawOverlay(ctx, firstPass ? "Passaggio completato" : "Livello completato",
          firstPass ? `${next}  PER IL PASSAGGIO 2` : `${next}  PER PROSEGUIRE`, this.stage.name.toUpperCase());
      }
      if (this.state === "paused") this.drawOverlay(ctx, "In pausa",
        touch ? "PAUSA O AVANTI PER RIPRENDERE" : "P  /  INVIO  PER RIPRENDERE", this.stage.name.toUpperCase());
      if (this.state === "lost" && hero.poseTime > 0.65) this.drawOverlay(ctx, "Sei caduto", `${next}  PER RIPROVARE`,
        this.checkpoint ? "CHECKPOINT ATTIVO" : "IL CASTELLO ATTENDE");
      if (this.state !== "lost") {
        this.dialogue.draw(ctx, this.state === "cleared" || this.state === "won" ? 422 : 123);
      }

      if (this.state === "playing" && this.messageTime > 0) {
        ctx.fillStyle = "rgba(7,7,15,.78)";
        ctx.fillRect(251, 80, 458, 33);
        this.text(ctx, "RACCOGLI I SIGILLI E SCONFIGGI IL GUARDIANO", 480, 97, 15, "#e7d7ae");
      } else if (this.state === "playing" && (hero.x >= 2670 || (!this.boss.alive && this.dialogue.bossPhase >= 0))) {
        const missing = this.relics.length - this.collected;
        const message = this.portalOpen ? "PORTALE APERTO →" : this.boss.alive ? "SCONFIGGI IL GUARDIANO" :
          missing === 1 ? "PORTALE CHIUSO · MANCA 1 SIGILLO" : `PORTALE CHIUSO · MANCANO ${missing} SIGILLI`;
        Sprites.rect(ctx, 276, 80, 408, 33, "#080812e8");
        this.text(ctx, message, 480, 97, 15, this.portalOpen ? "#a0ffdf" : "#ffe1a4");
      }
    }

    drawHud(ctx) {
      ctx.fillStyle = "rgba(8,8,18,.82)";
      ctx.fillRect(18, 18, 299, 50);
      ctx.strokeStyle = "#b38b56";
      ctx.strokeRect(18.5, 18.5, 299, 50);
      for (let i = 0; i < this.player.maxHealth; i++) {
        ctx.globalAlpha = i < this.player.health ? 1 : 0.27;
        ctx.drawImage(Sprites.heart, 32 + i * 28, 40, 22, 22);
      }
      for (let i = 0; i < this.relics.length; i++) {
        ctx.globalAlpha = i < this.collected ? 1 : 0.28;
        ctx.drawImage(Sprites.seal, 188 + i * 30, 31, 22, 22);
      }
      ctx.globalAlpha = 1;
      this.text(ctx, this.player.hero.name, 99, 28, 14, "#ffe3ab");
      this.text(ctx, `${this.index + 1} · ${this.stage.name}`, 480, 42, 21, "#ffe3ab");
      this.text(ctx, `PASSAGGIO ${this.pass}/${PASSES_PER_STAGE}`, 480, 64, 13, "#ffe3ab");
      this.text(ctx, `PUNTI  ${String(this.score).padStart(6, "0")}`, 850, 42, 18, "#ffe3ab");
      const { rect } = Sprites;
      rect(ctx, 18, 72, 213, 50, "#080812d1");
      const loadout = `K: ${this.combat.weaponName} ×${this.combat.ammo} · L: ${this.combat.spellName}`;
      this.text(ctx, loadout, 124, 86, loadout.length > 29 ? 10 : 12, "#ffe3ab");
      this.text(ctx, "MP", 36, 107, 12, "#c2eaff");
      rect(ctx, 52, 102, 168, 9, "#293452");
      rect(ctx, 52, 102, 168 * this.combat.mana / 100, 9, "#65beee");
      for (const [key, charge] of this.combat.charges) {
        const magic = key === "KeyL";
        const y = magic ? 151 : 127;
        rect(ctx, 18, y, 213, 21, "#080812e8");
        this.text(ctx, magic ? "L" : "K", 36, y + 10, 12, "#ffdda4");
        rect(ctx, 52, y + 6, 168, 9, "#392743");
        rect(ctx, 52, y + 6, 168 * charge.time, 9, charge.time >= 1 ? "#fff2a4" : "#f0a847");
      }
      if (this.bossBattle) {
        rect(ctx, 289, 475, 382, 46, "#100c1bea");
        this.text(ctx, this.stage.guardian.toUpperCase(), 480, 490, 15, "#ffe3ab");
        rect(ctx, 303, 502, 354, 9, "#3d263f");
        rect(ctx, 303, 502, 354 * this.boss.health / this.boss.maxHealth, 9, "#db4866");
      }
    }

    drawOverlay(ctx, title, action, subtitle) {
      ctx.save();
      const veil = ctx.createLinearGradient(0, 0, 820, 0);
      veil.addColorStop(0, "#070619f7");
      veil.addColorStop(0.50, "#0d0925c7");
      veil.addColorStop(0.80, "#09061a18");
      veil.addColorStop(1, "#09061a00");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, 960, 540);
      ctx.textAlign = "center";
      ctx.font = `bold ${this.state === "title" ? 88 : 64}px Georgia, serif`;
      ctx.fillStyle = "#7e1d3a";
      ctx.fillText(title, 292, 250, 506);
      const gold = ctx.createLinearGradient(0, 180, 0, 247);
      gold.addColorStop(0, "#fff7ce");
      gold.addColorStop(0.55, "#f4cd7d");
      gold.addColorStop(1, "#ba7037");
      ctx.fillStyle = gold;
      ctx.fillText(title, 292, 244, 506);
      ctx.drawImage(Sprites.seal, 275, 114, 34, 34);
      for (const x of [165, 319]) Sprites.rect(ctx, x, 130, 100, 1, "#c09761");
      ctx.letterSpacing = "4px";
      if (this.state === "title") this.text(ctx, "tra Pranzi e Cenette", 292, 274, 24, "#ffe1ae");
      this.text(ctx, subtitle, 292, this.state === "title" ? 314 : 284, 16, "#edcaa7");
      ctx.letterSpacing = "1px";
      ctx.globalAlpha = 0.86 + 0.14 * Math.sin(this.time * 3);
      Sprites.rect(ctx, 129, 351, 326, 46, "#41152cf0");
      ctx.strokeStyle = "#d8aa68";
      ctx.strokeRect(132.5, 354.5, 319, 39);
      this.text(ctx, action, 292, 375, 15, "#fff1c8");
      ctx.restore();
    }

    text(ctx, content, x, y, size, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = `bold ${size}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "#000";
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      ctx.fillText(content, x, y);
      ctx.restore();
    }
  }

  window.Game = Game;
})();
