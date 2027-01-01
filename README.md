# Castelvania tra Pranzi e Cenette

Platform gotico in pixel art con HTML5 Canvas, JavaScript e Web Audio.
Grafica, codice e ambientazione sono originali e non utilizzano risorse di
*Castlevania*.

## Avvio

Apri `index.html` in un browser moderno. Non sono richiesti installazione,
build o server locale.

Prima di iniziare, scegli un personaggio dal menu. Tutti hanno gli stessi
comandi e abilità; cambiano sprite, ritratto e battute di mostri e guardiani.
Quando avvii la partita, il gioco entra a schermo intero se il browser lo
consente. La schermata si adatta allo spazio disponibile anche in finestra.

## Obiettivo

Attraversa dieci livelli, dalle Mura maledette alla Torre della Mezzanotte.
Nella seconda metà della campagna esplora la Foresta delle Lanterne, le
Miniere di Cristallo, il Porto dei Relitti e l’Osservatorio Eclissato.
Completa ogni livello due volte prima di passare al successivo. Nel
secondo passaggio ci sono il 50% di nemici comuni in più, arrotondato per
eccesso. In entrambi i passaggi raccogli quattro sigilli e sconfiggi il
guardiano per aprire il portale. L’Orologio di Fine Anno 2026 ti aspetta
nella Torre.

## Controlli

| Azione | Tasti |
|---|---|
| Inizia / riprova | `Invio`, `Spazio` o clic sul gioco |
| Movimento | `A` / `D` oppure frecce |
| Salto | `Spazio`, `W` o freccia su |
| Spada | `J` |
| Arma da lancio / cambia arma | `K` / `Q` |
| Magia / cambia magia | `L` / `E` |
| Pausa / riprendi | `P` |
| Schermo intero | `F` |
| Riavvia il passaggio dall'inizio | `R` |
| Silenzia / riattiva | `M` |

Su smartphone usa **←** e **→** per muoverti o scegliere un passaggio nel
menu, e **Avanti** per iniziare, proseguire o riprovare. Puoi muoverti e
saltare o attaccare insieme. Tieni premuto **Lancio** o **Magia** per
caricare e rilascia il pulsante per usare l'abilità.

Tieni premuto il salto per raggiungere le piattaforme più alte. L'audio si
attiva alla prima interazione. Regola musica ed effetti sotto il gioco:
ogni sigillo aggiunge uno strumento al tema del castello.

Pugnale, ascia, boomerang e bomba condividono le munizioni. Raccogli
munizioni e mana a terra o dai bottini di casse e nemici: non si
rigenerano. Tieni premuto `K` o `L` per aumentare la potenza, poi
rilascia per attaccare. La carica massima richiede un secondo e
aumenta il danno senza aumentare il costo. Il fuoco brucia
e il ghiaccio immobilizza i nemici comuni e rallenta i guardiani.
Premi `E` per selezionare **Onda energetica** dopo Fuoco e Ghiaccio.
Costa 25 mana: tieni premuto `L` per trasformarti e rilascia per sparare.
A carica piena, l’onda attraversa il terreno, travolge più nemici e
frantuma le casse sul suo percorso.

Dopo una sconfitta, `Invio` riparte dall'ultimo checkpoint del passaggio.
I passaggi sbloccati vengono salvati nel browser quando la memorizzazione
locale è disponibile. Usa le frecce nel menu per scegliere un passaggio.

## Struttura

- `index.html` e `styles.css`: pagina e presentazione.
- `src/game.js`: ciclo di gioco, stato e interfaccia.
- `src/player.js`: movimento, combattimento e salute.
- `src/enemy.js` e `src/monsters.js`: nemici, guardiani e sprite.
- `src/level.js`: geometria e rendering del livello.
- `src/scenery.js`: fondali e ambientazioni.
- `src/combat.js`: armi da lancio, magia, munizioni e proiettili.
- `src/collision.js`: collisioni AABB.
- `src/sprites.js`: pixel art procedurale.
- `src/effects.js`: particelle, atmosfera ed effetti d'impatto.
- `src/audio.js`: musica dinamica e sintesi degli effetti sonori.
