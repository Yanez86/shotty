# shotty

Sparatutto in pixel art per telefono: guidi un plotone che marcia verso l'orizzonte e ferma l'orda di zombie. È una PWA, si installa e funziona offline.

## Regole del progetto

- Solo telefono, in verticale.
- Nessun codice senza conferma espressa del proprietario.
- `main` è sempre giocabile. Ogni versione nasce su un branch `feature/x.y.z` e, una volta approvata, riceve un tag `vx.y.z`.
- Il numero di versione sta solo in `package.json`; ogni rilascio aggiorna `CHANGELOG.md`.

## Regole del gioco

- Il plotone segue il dito e spara da solo.
- Gli zombie arrivano dall'orizzonte. Chi raggiunge il plotone elimina degli omini: a zero la partita finisce.
- Sui marciapiedi avanzano casse da rompere con un certo numero di colpi. Contengono un nuovo sparo o rinforzi (x2, +5 e così via). Se una cassa ti supera intera, il premio è perso.
- Si disegnano al massimo 30 omini; oltre, crescono il contatore e il danno.
- Partita infinita, con record salvato sul telefono.

## Tappe

| Versione | Contenuto |
| --- | --- |
| 0.1.0 | PWA, strada, movimento e sparo |
| 0.2.0 | Zombie, ondate, perdite e punteggio |
| 0.3.0 | Casse, rinforzi e tipi di sparo |
| 0.4.0 | Boss, suoni e rifiniture grafiche |
| 1.0.0 | Bilanciamento e prove su telefoni reali |

## Sviluppo

Serve Node 22 o successivo.

```sh
npm install
npm run build
npm test
npm run serve
```

Il gioco è in TypeScript e Canvas 2D, senza librerie. Ogni push su `main` lo pubblica su GitHub Pages: la prima volta va scelto "GitHub Actions" in Settings › Pages › Source.

Font: Pixelify Sans, licenza OFL (`public/fonts/OFL.txt`).
