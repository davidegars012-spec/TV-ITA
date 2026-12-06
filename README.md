# TV-ITA · Prysm Liquid Glass

Build Android TV personale di [Prysm](https://github.com/dereferencex/prysm), con un layer
interfaccia **liquid glass** applicato sopra al client originale.

![Platform](https://img.shields.io/badge/platform-Android%20TV-3DDC84?logo=android&logoColor=white)
![Expo](https://img.shields.io/badge/Expo%20SDK-58-000020?logo=expo&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Cosa cambia

Il layer glass vive in [`overlay/`](overlay) e viene copiato sul sorgente estratto prima
della build. Non modifica il player, i moduli nativi o la logica delle playlist: è solo UI.

- **Superfici glass riutilizzabili** — nuovo componente `TvGlass` con riempimento
  traslucido, bordo luminoso, riflesso speculare superiore e aloni d'accento.
- **Navigazione TV** — barra flottante arrotondata; tab attiva e tab a fuoco con bordo
  e alone accent.
- **Home** — hero panel glass con contatore canali/preferiti/categorie, tile e card
  canale con riflesso e focus luminoso.
- **Live TV** — colonne categoria e "Now Showing" glass, righe canale con bordo e glow
  in focus.
- **Ricerca e Preferiti** — campo di ricerca e card risultato in vetro, con bordo accent
  quando la D-pad si ferma sopra.
- **Impostazioni e componenti condivisi** — righe, pulsanti, chip, search bar e card
  usano gli stessi token glass.

Il vetro è **theme-aware**: funziona su Dark, Light, Pitch Black e con i colori dinamici
Material You, perché i token derivano dal tema attivo invece di essere hardcoded.

Nessun blur a runtime: riflessi e aloni sono layer statici, quindi lo scrolling con la
D-pad resta leggero anche su box TV modesti.

## Struttura del repository

```text
.
├─ prysm-tv-order.zip        # sorgente Prysm originale (invariato)
├─ overlay/                  # layer liquid glass sovrapposto in build
│  └─ client/components/...
├─ .github/workflows/
│  └─ blank.yml              # estrae lo zip, applica l'overlay, compila l'APK
└─ README.md
```

Il workflow esegue, nell'ordine:

1. `unzip` del sorgente in `source/prysm-main`
2. `cp -a overlay/. source/prysm-main/`
3. `npm ci`, `expo prebuild --platform android`, `assembleRelease`
4. upload dell'APK come artifact **TV-ITA-APK**

## Build

### GitHub Actions

Il workflow parte a ogni push su `main` oppure manualmente da **Actions → Build APK
Android TV → Run workflow**. L'APK firmato in debug/release secondo la config del
progetto viene caricato tra gli artifact per 14 giorni.

### In locale

```bash
unzip -q prysm-tv-order.zip -d source
cp -a overlay/. source/prysm-main/
cd source/prysm-main
npm ci
npx expo prebuild --platform android --no-install
cd android && ./gradlew assembleRelease
```

Requisiti: Node 22, JDK 17 e Android SDK.

## Note

- L'overlay è una **patch di presentazione**: se aggiorni `prysm-tv-order.zip`, ricontrolla
  i file in `overlay/` perché potrebbero servire dei rebase sui componenti cambiati.
- Il progetto originale è di [dereferencex](https://github.com/dereferencex/prysm) ed è
  distribuito con licenza MIT (vedi [`LICENSE`](LICENSE)). Questa build personale mantiene
  la stessa licenza e non include contenuti o abbonamenti.
