# accanto. — Compagnia autentica per le tue uscite

Web app Angular 20 responsive (mobile e desktop) in italiano per trovare e prenotare compagni verificati per uscite quotidiane platoniche (cinema, ristorante, caffè, musei, passeggiate, concerti, eventi +1, sport), con recensioni reali, verifica documentale obbligatoria per chi si candida e **Garanzia Uscita Serena** per i rimborsi.

## Architettura Backend Firebase

L’app utilizza Firebase (Firestore Enterprise + Firebase Authentication) con collezioni dedicate con prefisso `accanto_*`:

- `accanto_companions` + sottocollezione `reviews`: profili companion pubblici e recensioni verificate.
- `accanto_bookings`: prenotazioni degli utenti con stato pagamento protetto e richieste di rimborso.
- `accanto_applications`: candidature Companion con metadati/documenti d’identità (protetti e leggibili solo dall’utente richiedente).
- `accanto_users`: preferiti e profilo utente sincronizzati.
- **Firebase Authentication**: accesso con **Email/Password** e **Google Sign-In**.

## Configurazione Locale (`.env`)

1. Copia `.env.example` in `.env` (escluso da Git tramite `.gitignore`):

```bash
cp .env.example .env
```

2. Inserisci in `.env` le variabili Firebase (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`, `VITE_FIREBASE_DATABASE_ID`).

3. Avvia il server di sviluppo Angular:

```bash
npm install
npm start
```

Per compilare la build di produzione (lo script `prebuild` genera automaticamente `src/environments/environment.generated.ts` da `.env` o dalle variabili d’ambiente):

```bash
npm run build
```

## Deploy su GitHub Pages con GitHub Actions

Il repository include il workflow automatico [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):

1. Su GitHub apri **Settings → Secrets and variables → Actions** e aggiungi gli 8 Secrets `VITE_FIREBASE_*` dal tuo `.env`.
2. Apri **Settings → Pages** e seleziona **Source: GitHub Actions**.
3. Ad ogni push su `main`, la Action genera l’ambiente da Secrets, compila Angular con il `--base-href` del repository e pubblica `dist/accanto/browser` su GitHub Pages.
4. In Firebase Console (**Authentication → Settings → Authorized domains**), aggiungi `<tuo-username>.github.io`.
