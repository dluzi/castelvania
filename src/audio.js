(function () {
  "use strict";

  const roots = [50, 46, 48, 45, 50, 43, 46, 45];
  const melody = [
    [74, 0, 77, 76, 74, 69, 65, 69], [70, 0, 74, 0, 77, 76, 74, 0],
    [72, 76, 79, 0, 81, 79, 76, 72], [73, 0, 76, 0, 69, 0, 0, 0],
    [81, 0, 77, 74, 76, 77, 81, 84], [82, 0, 79, 77, 74, 0, 70, 0],
    [74, 77, 82, 81, 79, 77, 76, 74], [73, 0, 69, 0, 76, 0, 73, 0]
  ];
  const stages = [
    {
      roots, thirds: [3, 4, 4, 4, 3, 3, 4, 4], melody, pace: 0.205,
      lead: "triangle", sustain: 0.53, wind: [360, 0.08]
    },
    {
      roots: [43, 46, 41, 38], thirds: [3, 4, 3, 4], pace: 0.27,
      lead: "sine", sustain: 0.74, wind: [210, 0.055],
      melody: [
        [67, 0, 0, 70, 69, 0, 62, 0], [65, 0, 70, 0, 72, 70, 0, 0],
        [68, 0, 67, 0, 65, 60, 0, 63], [66, 0, 0, 69, 63, 0, 62, 0]
      ]
    },
    {
      roots: [48, 49, 44, 43], thirds: [3, 4, 4, 4], pace: 0.32,
      lead: "triangle", sustain: 1.1, wind: [135, 0.035],
      melody: [
        [84, 0, 75, 0, 0, 79, 0, 0], [85, 0, 0, 80, 0, 76, 0, 0],
        [84, 0, 80, 0, 75, 0, 0, 72], [71, 0, 0, 74, 77, 0, 71, 0]
      ]
    },
    {
      roots: [52, 55, 50, 47], thirds: [3, 4, 4, 4], pace: 0.175,
      lead: "triangle", sustain: 0.33, wind: [790, 0.14],
      melody: [
        [76, 78, 79, 0, 83, 81, 79, 76], [74, 79, 83, 86, 0, 83, 81, 79],
        [78, 0, 81, 86, 88, 86, 81, 78], [75, 78, 83, 0, 81, 78, 75, 71]
      ]
    },
    {
      roots: [45, 41, 46, 40], thirds: [3, 4, 4, 4], pace: 0.22,
      lead: "sawtooth", sustain: 0.55, wind: [470, 0.065],
      melody: [
        [81, 0, 76, 72, 81, 0, 84, 83], [77, 81, 84, 0, 89, 88, 84, 81],
        [82, 0, 86, 82, 77, 0, 74, 77], [80, 83, 86, 0, 84, 83, 80, 76]
      ]
    },
    { roots: [45, 48, 43, 40], thirds: [3, 4, 4, 4], pace: 0.25, lead: "sine", sustain: 0.7, wind: [640, 0.11],
      melody: [[69, 0, 72, 0, 76, 72, 69, 0], [72, 76, 79, 0, 84, 0, 79, 0],
        [67, 0, 71, 74, 79, 74, 71, 0], [68, 0, 71, 0, 76, 0, 71, 68]] },
    { roots: [47, 43, 52, 42], thirds: [3, 4, 3, 4], pace: 0.29, lead: "triangle", sustain: 0.92, wind: [190, 0.04],
      melody: [[83, 0, 0, 78, 0, 74, 0, 0], [79, 0, 86, 0, 83, 0, 0, 0],
        [88, 0, 0, 83, 79, 0, 76, 0], [82, 0, 78, 0, 73, 0, 70, 0]] },
    { roots: [43, 41, 46, 38], thirds: [3, 3, 4, 4], pace: 0.19, lead: "square", sustain: 0.31, wind: [1510, 0.17],
      melody: [[67, 0, 74, 74, 70, 67, 0, 62], [65, 0, 72, 72, 68, 65, 60, 0],
        [70, 77, 0, 74, 77, 82, 77, 0], [69, 69, 66, 0, 62, 66, 60, 0]] },
    { roots: [49, 45, 52, 44], thirds: [3, 4, 4, 4], pace: 0.28, lead: "sine", sustain: 0.93, wind: [870, 0.13],
      melody: [[85, 80, 76, 0, 73, 76, 80, 0], [81, 0, 76, 73, 76, 0, 81, 0],
        [83, 88, 92, 0, 88, 0, 83, 0], [84, 80, 75, 0, 72, 0, 80, 0]] },
    { roots: [48, 47, 44, 43], thirds: [3, 3, 4, 4], pace: 0.17, lead: "triangle", sustain: 0.56, wind: [580, 0.13],
      melody: [[72, 0, 79, 0, 84, 79, 75, 0], [71, 0, 78, 0, 83, 78, 74, 0],
        [68, 0, 75, 0, 84, 80, 75, 0], [67, 71, 74, 77, 79, 77, 74, 71]] }
  ];
  const bossScore = {
    roots: [45, 46, 42, 40], thirds: [3, 3, 3, 4], pace: 0.145,
    lead: "square", sustain: 0.27,
    melody: [
      [69, 69, 72, 75, 76, 75, 72, 0], [70, 70, 73, 76, 77, 76, 73, 0],
      [66, 69, 72, 73, 78, 73, 72, 69], [68, 71, 74, 76, 80, 76, 74, 71]
    ]
  };
  const stageAmbience = [
    [0.2, null],
    [0.75, [["triangle", 180, 70, 0.26, 0.13], ["sine", 510, 280, 0.12, 0.09, 0.17]]],
    [1.25, [["sine", 1750, 860, 0.4, 0.085], ["sine", 880, 570, 0.52, 0.045, 0.16]]],
    [0.9, [["noise", 1250, 330, 0.85, 0.24]]],
    [1.1, [["triangle", 240, 171, 0.83, 0.1], ["noise", 1900, 510, 0.34, 0.12, 0.15]]],
    [1.1, [["noise", 960, 310, 1.8, 0.16]]],
    [1, [["sine", 2100, 1370, 0.16, 0.13], ["sine", 1370, 900, 0.44, 0.05, 0.15]]],
    [0.7, [["noise", 4700, 1400, 0.65, 0.19], ["noise", 610, 100, 1.6, 0.2]]],
    [1.2, [["noise", 1850, 430, 2.3, 0.18]]],
    [0.53, [["triangle", 1250, 380, 0.095, 0.12], ["noise", 480, 260, 0.42, 0.06]]]
  ];
  const frequency = note => 440 * 2 ** ((note - 69) / 12);

  class Soundtrack {
    constructor() {
      this.music = document.querySelector("#music");
      this.effects = document.querySelector("#effects");
      this.button = document.querySelector("#mute");
      this.muted = false;
      this.button.onclick = () => this.toggle();
      for (const slider of [this.music, this.effects]) {
        slider.oninput = () => {
          this.unlock();
          this.mix();
        };
      }
    }

    unlock() {
      if (this.paused) return;
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return;
      }
      if (!window.AudioContext) return;
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
      const ctx = this.ctx;
      this.song = ctx.createGain();
      this.sfx = ctx.createGain();
      this.master = ctx.createGain();
      this.song.connect(this.master);
      this.sfx.connect(this.master);
      this.master.connect(ctx.destination);
      this.mix();
      const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      const impulse = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const response = impulse.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.random() * 2 - 1;
        if (i < response.length) response[i] = samples[i] * (1 - i / response.length) ** 4;
      }
      this.noise = noise;
      const room = ctx.createConvolver();
      room.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.21;
      this.song.connect(room);
      room.connect(wet).connect(this.master);
      const wind = ctx.createBufferSource();
      wind.buffer = noise;
      wind.loop = true;
      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.frequency.value = 360;
      this.windLevel = ctx.createGain();
      this.windLevel.gain.value = 0.055;
      wind.connect(this.windFilter).connect(this.windLevel).connect(this.sfx);
      wind.start();
      this.next = 0;
      this.ambient = 0;
    }

    restart() {
      this.state = null;
      this.ambient = 0;
    }

    mix() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, now, 0.012);
      this.song.gain.setTargetAtTime(Number(this.music.value), now, 0.012);
      this.sfx.gain.setTargetAtTime(Number(this.effects.value), now, 0.012);
    }

    toggle() {
      this.unlock();
      this.muted = !this.muted;
      this.button.textContent = this.muted ? "Riattiva audio" : "Silenzia";
      this.button.setAttribute("aria-pressed", String(this.muted));
      this.mix();
    }

    sound(bus, type, start, end, duration, volume, when = this.ctx.currentTime) {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      let source;
      if (type === "noise") {
        source = ctx.createBufferSource();
        source.buffer = this.noise;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.frequency.setValueAtTime(start, when);
        filter.frequency.exponentialRampToValueAtTime(end, when + duration);
        source.connect(filter).connect(gain);
      } else {
        source = ctx.createOscillator();
        source.type = type;
        source.frequency.setValueAtTime(start, when);
        source.frequency.exponentialRampToValueAtTime(end, when + duration);
        source.connect(gain);
      }
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(volume, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      gain.connect(bus);
      source.start(when);
      source.stop(when + duration);
    }

    effect(name) {
      if (!this.ctx || this.muted) return;
      const play = (...args) => this.sound(this.sfx, ...args);
      const now = this.ctx.currentTime;
      switch (name) {
        case "jump": play("triangle", 170, 620, 0.23, 0.24); break;
        case "land": play("noise", 700, 100, 0.19, 0.58); break;
        case "step": play("noise", 1300, 220, 0.08, 0.24); break;
        case "slash": play("noise", 4400, 180, 0.22, 0.41); break;
        case "hit":
          play("triangle", 1310, 1210, 0.38, 0.25);
          play("noise", 5500, 100, 0.14, 0.6);
          break;
        case "bones":
          for (let i = 0; i < 5; i++) play("noise", 3800, 500, 0.11, 0.4, now + i * 0.047);
          break;
        case "bat": play("sine", 2200, 870, 0.16, 0.095); break;
        case "hurt": play("sawtooth", 190, 43, 0.38, 0.16); break;
        case "seal":
          [74, 81, 86, 89].forEach((note, i) => {
            play("sine", frequency(note), frequency(note), 0.8, 0.23, now + i * 0.085);
          });
          break;
        case "portal":
          play("triangle", 65, 520, 2.1, 0.36);
          play("noise", 150, 1850, 1.9, 0.52);
          break;
        case "thunder": play("noise", 410, 60, 2, 0.85); break;
        case "pickup":
          play("sine", 660, 890, 0.17, 0.22);
          play("triangle", 1120, 1120, 0.2, 0.12, now + 0.06);
          break;
        case "chime":
          play("triangle", 174, 172, 2.4, 0.35);
          play("sine", 421, 421, 1.9, 0.19);
          play("sine", 540, 538, 1.3, 0.13);
          break;
        case "dagger": play("triangle", 1760, 410, 0.13, 0.24); break;
        case "axe":
          play("noise", 2400, 260, 0.24, 0.32);
          play("triangle", 420, 115, 0.23, 0.2);
          break;
        case "boomerang":
          play("sine", 430, 980, 0.18, 0.18);
          play("triangle", 980, 320, 0.25, 0.14, now + 0.11);
          break;
        case "bomb":
          play("triangle", 220, 85, 0.17, 0.25);
          play("noise", 3400, 1750, 0.22, 0.16, now + 0.07);
          break;
        case "explosion":
          play("noise", 2400, 60, 0.85, 0.66);
          play("sine", 102, 30, 0.48, 0.43);
          break;
        case "fire":
          play("noise", 700, 2700, 0.42, 0.37);
          play("triangle", 135, 70, 0.28, 0.17);
          break;
        case "ice":
          play("sine", 2260, 1340, 0.46, 0.22);
          play("noise", 6400, 1800, 0.18, 0.24);
          break;
        case "wave":
          play("triangle", 640, 104, 0.59, 0.29);
          play("noise", 2700, 210, 0.58, 0.34);
          break;
        case "ghost": play("sine", 280, 540, 0.57, 0.23); break;
        case "wolf":
          play("sawtooth", 140, 360, 0.19, 0.12);
          play("triangle", 360, 185, 0.43, 0.2, now + 0.11);
          break;
        case "zombie":
          play("sawtooth", 143, 57, 0.43, 0.13);
          play("noise", 410, 140, 0.39, 0.21);
          break;
        case "checkpoint":
          [65, 72, 77].forEach((note, i) => {
            const hz = frequency(note);
            play("triangle", hz, hz, 0.6, 0.2, now + i * 0.075);
          });
          break;
        case "boss":
          play("sawtooth", 88, 38, 1, 0.22);
          play("triangle", 131, 55, 0.86, 0.27);
          play("noise", 970, 160, 0.78, 0.29, now + 0.12);
          break;
      }
    }

    update(state, seals, x, batNearby, index = 0, bossBattle = false) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      if (!stages[index]) index = 0;
      const playing = state === "playing";
      const stage = stages[index];
      const score = playing ? (bossBattle ? bossScore : stage) : stages[0];
      const changedStage = index !== this.index;
      if (state !== this.state || changedStage || score !== this.score) {
        if (this.phrase) {
          const outgoing = this.phrase;
          outgoing.gain.setTargetAtTime(0, now, 0.025);
          setTimeout(() => outgoing.disconnect(), 180);
        }
        if (changedStage || state !== this.state) {
          const [cutoff, level] = playing ? stage.wind : [360, 0.055];
          this.windFilter.frequency.setTargetAtTime(cutoff, now, 0.16);
          this.windLevel.gain.setTargetAtTime(level, now, 0.16);
          this.ambient = now;
          this.nextScenery = now + 0.35;
        }
        this.phrase = this.ctx.createGain();
        this.phrase.connect(this.song);
        this.state = state;
        this.index = index;
        this.score = score;
        this.step = 0;
        this.next = now;
      }
      if (playing && !this.muted && now >= this.ambient) {
        this.ambient = now + 0.2;
        if (index === 0 && window.Level?.torches?.some(pos => Math.abs(pos - x) < 115)) {
          this.sound(this.sfx, "noise", 3400, 300, 0.09, 0.015 + Math.random() * 0.095);
        }
        if (batNearby && Math.random() < 0.09) this.effect("bat");
      }
      if (playing && !this.muted && now >= this.nextScenery) {
        const [interval, sounds] = stageAmbience[index];
        this.nextScenery = sounds ? now + interval * (1 + Math.random()) : Infinity;
        if (sounds) {
          for (const [type, start, end, duration, volume, delay = 0] of sounds) {
            this.sound(this.sfx, type, start, end, duration, volume, now + delay);
          }
        }
      }
      this.next = Math.max(this.next, now);
      while (this.next < now + 0.11) {
        this.beat(state, seals);
        this.next += playing ? score.pace : 0.32;
        this.step++;
      }
    }

    beat(state, seals) {
      const score = this.score;
      const bar = Math.floor(this.step / 8) % score.roots.length;
      const tick = this.step % 8;
      const root = score.roots[bar];
      const third = score.thirds[bar];
      const note = (type, pitch, duration, level) => {
        const hz = frequency(pitch);
        this.sound(this.phrase, type, hz, hz, duration, level, this.next);
      };
      if (state !== "playing" && state !== "title") {
        const ending = state === "won" ? [62, 66, 69, 74, 81]
          : state === "cleared" ? [62, 65, 69, 74] : [62, 60, 57, 53, 50];
        if (this.step < ending.length) note("triangle", ending[this.step], 2.5, 0.38);
        return;
      }
      if (tick === 0) {
        for (const interval of [0, third, 7]) note("sine", root + interval, 2.5, 0.115);
        note("triangle", root - 12, 2.2, 0.3);
      }
      if (state === "title") {
        if (tick % 2 === 0) note("sine", root + [24, 19, 12 + third, 19][tick / 2], 1.7, 0.19);
        return;
      }
      const lead = score.melody[bar][tick];
      if (lead) {
        note(score.lead, lead, score.sustain, score.lead === "square" || score.lead === "sawtooth" ? 0.1 : 0.21);
        note("sine", lead + 12, 0.25, 0.063);
      }
      if (tick % 2 === 0) note("square", root - 12, 0.32, 0.055);
      if (seals >= 1) note("sawtooth", root + [0, 7, 12, 7][tick % 4], 0.18, 0.046);
      if ((seals >= 2 || score === bossScore) && tick % 4 === 0) {
        this.sound(this.phrase, "sine", 142, 38, 0.38, 0.33, this.next);
      }
      if (seals >= 3 && tick % 4 === 2) this.sound(this.phrase, "noise", 4200, 400, 0.24, 0.23, this.next);
      if (seals >= 4 && lead) note("square", lead - 12, 0.39, 0.054);
    }
  }
  window.Soundtrack = Soundtrack;
})();
