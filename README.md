# Accanto — Compagnia autentica e verificata per le tue uscite

Web app responsive (mobile e desktop) in italiano per cercare, confrontare e prenotare compagni verificati per uscite quotidiane platoniche (cinema, ristorante, caffè, musei, passeggiate, concerti, eventi +1, sport), con recensioni reali, verifica documentale obbligatoria per i Companion e **Garanzia Uscita Serena** per i rimborsi.

## Architettura Backend Firebase

L’app utilizza Firebase (Firestore Enterprise + Firebase Authentication) con collezioni dedicate con prefisso `accanto_*`:

- `accanto_companions` + sottocollezione `reviews`: profili companion pubblici e recensioni verificate.
- `accanto_bookings`: prenotazioni degli utenti con stato pagamento protetto e richieste di rimborso.
- `accanto_applications`: candidature Companion con metadati/documenti d’identità (protetti e leggibili solo dall’utente richiedente).
- `accanto_users`: preferiti e profilo utente sincronizzati.
- **Firebase Authentication**: accesso con **Email/Password** e **Google Sign-In** (navigazione catalogo aperta a tutti; accesso richiesto per prenotare, recensire, chiedere rimborsi o candidarsi).

## Configurazione Locale (`.env`)

1. Copia `.env.example` in `.env` (il file `.env` è escluso da Git tramite `.gitignore` e non va mai committato):

```bash
cp .env.example .env
```

2. Inserisci in `.env` le chiavi Firebase del tuo progetto (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`, `VITE_FIREBASE_DATABASE_ID`).

3. Avvia l’app in locale:

```bash
npm install
npm run dev
```

Per verificare la build di produzione:

```bash
npm run build
```

## Deploy su GitHub Pages con GitHub Actions

Il repository include il workflow automatico [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):

1. Su GitHub apri **Settings → Secrets and variables → Actions** e aggiungi i seguenti Repository Secrets con i valori del tuo `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_MEASUREMENT_ID`
   - `VITE_FIREBASE_DATABASE_ID`
2. Apri **Settings → Pages** e seleziona **Source: GitHub Actions**.
3. Ad ogni push su `main`, la Action calcola automaticamente `VITE_BASE_PATH` (`/<nome-repo>/`, oppure `/` se è `<utente>.github.io`), compila `dist/` e pubblica su GitHub Pages.
4. **Importante per Google Sign-In / Auth**: in Firebase Console (**Authentication → Settings → Authorized domains**), aggiungi il tuo dominio GitHub Pages (`<tuo-username>.github.io`, senza `https://` né percorso).
