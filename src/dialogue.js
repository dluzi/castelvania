(function () {
  "use strict";

  const monsterLineTime = 6;
  const bossLineTime = 15;
  const monsters = {
    skeleton: ["Scheletro", "Io ci metto le ossa. Tu hai portato"],
    bat: ["Pipistrello", "Da quassù vedo tutto. Soprattutto"],
    ghost: ["Fantasma", "Lascio passare tutto, tranne le occasioni di ridere. Fammi vedere"],
    wraith: ["Spettro scattante", "Al tre parto! Non dirmi che stai ancora cercando"],
    wolf: ["Lupo", "Non ululo per la luna. Ho appena visto"],
    zombie: ["Zombie", "Mi sono alzato apposta per vedere"],
    armoredZombie: ["Zombie corazzato", "Ho un’armatura da parata. Fammi indovinare: tu hai"]
  };
  const bosses = {
    knight: [
      "Io custodisco il portale da tre secoli. Tu pensi di entrare con",
      "Metà armatura a terra. Congratulazioni: hai appena sbloccato il servizio lavanderia.",
      "Rivincita domani? Magari senza armatura a rate:"
    ],
    hydra: [
      "Tre teste, tre pareri. Per una volta siamo d’accordo: vogliamo vedere",
      "Una testa propone la ritirata. Le altre due stanno ancora cercando di mettersi d’accordo.",
      "Abbiamo perso per tre voti a zero:"
    ],
    king: [
      "Udienza concessa. Il mio ciambellano ha richiesto di vedere",
      "Il trono scricchiola. Se crolla, sosterrò che era una trappola reale.",
      "Giù la corona. Anzi, piano: è presa in prestito. Ultimo decreto:"
    ],
    frostwolf: [
      "Questa pista è per soli lupi. Facciamo un’eccezione per",
      "Se stai cercando il rifugio, prima prova a non scivolare sul mio orgoglio.",
      "Ottima discesa. Pessimo giudice, lo ammetto:"
    ],
    specter: [
      "Quattro sigilli per entrare e nemmeno un «permesso»? Almeno mostrami",
      "Era un castello infestato. Adesso lo infesti tu, e io pago ancora l’affitto.",
      "Ti lascio il castello. La prossima riunione di condominio è già domani:"
    ],
    lantern: [
      "Il pedaggio per attraversare il ponte? Una storia che valga più di",
      "Se vedi due luci, una è la mia lanterna. L’altra ha già bruciato il ponte alle tue spalle.",
      "Spegni lo stoppino prima di andare. Già che ci sei,"
    ],
    crystal: [
      "Questa grotta restituisce ogni rumore. Scommetto che sa imitare anche",
      "Crepato non vuol dire rotto. Vuol dire che ora ti vedo da cinque angolazioni.",
      "Prendi pure una scheggia per ricordo. E scrivi sul cartellino:"
    ],
    captain: [
      "Nessuno sale a bordo senza dichiarare il carico. Iniziamo con",
      "Ho perso una vela e mezza ciurma. Per fortuna il cannone sa nuotare.",
      "Ammaino la bandiera. Sul giornale di bordo scrivi soltanto:"
    ],
    astronomer: [
      "Ho visto una cometa in arrivo. Dal telescopio somigliava sorprendentemente a",
      "Due stelle fuori orbita. Non è colpa della gravità: ho sbagliato il conto.",
      "Chiudo la cupola. Nelle effemeridi puoi lasciare una nota:"
    ]
  };
  const yearBanter = {
    Danilo: [
      "Danilo, accorcia quel mantello. Se me lo prendo negli ingranaggi, oggi dura un mese.",
      "Bel giro di mantello, Danilo. Mi hai fatto perdere un quarto d’ora e tutta la dignità.",
      "Ultimo rintocco, Danilo! Se inciampi nel mantello, almeno cadi nell’anno nuovo.",
      "Passa, Danilo. Per la cerimonia di Capodanno il mantello va benissimo così."
    ],
    Liberato: [
      "Liberato, la tua bussola punta al futuro? La mia lancetta si è piantata sul 31 dicembre.",
      "Liberato, qui il nord non conta: segui il ticchettio. Se lo senti alle spalle, salta.",
      "Mi hai fatto girare le lancette al contrario, Liberato. Adesso il nord è sopra le sei!",
      "Avevi ragione tu, Liberato: per andare avanti bastava smettere di cercare il nord."
    ],
    Marcello: [
      "Marcello, sul tuo tovagliolo hai disegnato anche l’uscita dal 2026?",
      "Marcello, la macchia di sugo sulla mappa sono io. Le due frecce sono le mie lancette.",
      "Non girare il tovagliolo, Marcello! L’ultima freccia l’ho appena aggiunta io.",
      "Conserva quella mappa, Marcello. È la prima su cui mi segnano come anno passato."
    ],
    Dario: [
      "Dario, nel tuo manuale c’è una mossa contro gli straordinari di fine anno?",
      "Hai letto il capitolo sui rintocchi doppi, Dario? Tra poco serve.",
      "Dario, questa è la mossa segreta che non ho mai messo per iscritto. Guarda i miei piedi.",
      "Aggiungi un’appendice, Dario: come battere un anno intero senza voltare pagina."
    ],
    "Maria Ida": [
      "Maria Ida, dammi il tempo di finire il caffè. Sono fermo a un minuto da mezzanotte.",
      "Maria Ida, hai agitato talmente tanto la tazza che il cucchiaino mi batte il tempo.",
      "Maria Ida, doppio rintocco e niente zucchero. Io a quest’ora lo prendo così.",
      "Ora sì che puoi finire il caffè, Maria Ida. Il conto lascialo al 2026."
    ],
    Leonardo: [
      "Leonardo, con quella corona puoi decretare l’intervallo, ma io decido quando finisce.",
      "Ti concedo cinque minuti in più d’intervallo, Leonardo. Se riesci ad acchiapparli.",
      "Driiin! Leonardo, è l’ultima campanella. Vediamo chi arriva per primo alla porta!",
      "Hai vinto, Leonardo. Da domani l’intervallo lo decidi tu, parola di orologio."
    ],
    Maddalena: [
      "Maddalena, alza la lanterna. Il mio quadrante non vede la luce da gennaio.",
      "Maddalena, non contare le ombre della tua lanterna: sono io che le faccio girare.",
      "Tieni la lanterna ben alta, Maddalena. A mezzanotte qui rimarrà accesa solo quella.",
      "Fammi luce un’ultima volta, Maddalena. Voglio vedere il nuovo anno prima di spegnermi."
    ],
    Sonia: [
      "Sonia, propongo un duetto: tu col campanello, io con dodici rintocchi.",
      "Sonia, il tuo campanello è in tono. Sono le mie lancette che stanno perdendo il tempo.",
      "Sonia, hai chiesto un bis? Stavolta suono tutti i rintocchi insieme!",
      "Suona tu la mezzanotte, Sonia. Le mie campane hanno dato tutto."
    ],
    Luisa: [
      "Luisa, nel tuo quaderno c’è un incantesimo per saltare direttamente a Capodanno?",
      "Luisa, annota che servono due lancette per governare il tempo. La terza è per barare.",
      "Strappa la pagina, Luisa! Nell’ultima formula ho scritto «ripeti questo dicembre».",
      "Scrivi soltanto questo, Luisa: il 2026 ha fatto del suo meglio. Poi volta pagina."
    ]
  };
  const defaultYearBanter = [
    "Hai un minuto? Io me lo tengo stretto da tutto l’anno.",
    "Un rintocco non ti è bastato. Proviamo con due.",
    "Ultimo giro di lancette. Dopo questo, non rispondo più del tempo.",
    "Vai pure. Il prossimo anno ti aspetta dall’altra parte."
  ];

  class Dialogue {
    constructor(hero) {
      this.hero = hero;
      this.seen = new Set();
      this.bossPhase = -1;
      this.line = null;
      this.bossQueue = [];
    }

    tick(dt) {
      while (this.line && dt >= this.line.time) {
        dt -= this.line.time;
        this.line = this.bossQueue.shift() || null;
      }
      if (this.line) this.line.time -= dt;
    }

    queueBossLines(boss, guardian, bossBattle) {
      if (!boss || (!bossBattle && boss.alive)) return;
      const year = boss.type === "year2026";
      const lastPhase = year ? 3 : 2;
      const phase = !boss.alive ? lastPhase :
        year ? boss.bossPhase - 1 : Number(boss.health <= boss.maxHealth / 2);
      if (phase <= this.bossPhase) return;

      const { name, motif, comeback } = this.hero;
      const lines = bosses[boss.type];
      if (!year && !lines) return;
      const texts = year ? (yearBanter[name] || defaultYearBanter) : [
        `${name}, ${lines[0].charAt(0).toLowerCase()}${lines[0].slice(1)} ${motif}?`,
        `${name}, ${lines[1].charAt(0).toLowerCase()}${lines[1].slice(1)} E io che temevo solo ${motif}.`,
        `${name}, ${lines[2]} ${comeback}.`
      ];
      const first = !boss.alive && this.bossPhase < 0 ? lastPhase : this.bossPhase + 1;
      for (let i = first; i <= phase; i++) {
        const line = { speaker: guardian, text: texts[i], time: bossLineTime, boss: true };
        if (this.line?.boss) this.bossQueue.push(line);
        else this.line = line;
      }
      this.bossPhase = phase;
    }

    update(dt, player, enemies, boss, guardian, bossBattle) {
      this.tick(dt);
      this.queueBossLines(boss, guardian, bossBattle);
      if (this.line || bossBattle) return;
      const nearby = enemies.find(enemy => enemy.alive && !enemy.boss && enemy.phase !== "buried" &&
        monsters[enemy.type] && !this.seen.has(enemy.type) &&
        Math.abs(player.x - enemy.x) < 180 && Math.abs(player.y - enemy.y) < 130);
      if (!nearby) return;
      const { name, motif } = this.hero;
      const [speaker, setup] = monsters[nearby.type];
      this.seen.add(nearby.type);
      this.line = { speaker, text: `${name}! ${setup} ${motif}${nearby.type === "skeleton" ? "?" : "."}`, time: monsterLineTime };
    }

    draw(ctx, y = 123) {
      if (!this.line) return;
      const { speaker, text, boss } = this.line;
      ctx.save();
      ctx.font = "bold 17px Georgia, serif";
      const lines = [];
      let line = "";
      for (const word of text.split(" ")) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(candidate).width > 500) {
          lines.push(line);
          line = word;
        } else line = candidate;
      }
      lines.push(line);
      ctx.fillStyle = "#0e0b1cee";
      ctx.fillRect(212, y, 536, 36 + lines.length * 21);
      ctx.strokeStyle = boss ? "#e7ae5a" : "#a794be";
      ctx.strokeRect(212.5, y + 0.5, 535, 35 + lines.length * 21);
      ctx.fillStyle = boss ? "#ffd58e" : "#ddc9fa";
      ctx.font = "bold 12px monospace";
      ctx.fillText(speaker.toUpperCase(), 230, y + 20);
      ctx.fillStyle = "#fff2dc";
      ctx.font = "bold 17px Georgia, serif";
      lines.forEach((row, index) => ctx.fillText(row, 230, y + 41 + index * 21));
      ctx.restore();
    }
  }
  window.Dialogue = Dialogue;
})();
