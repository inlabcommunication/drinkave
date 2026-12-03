# Test automatici (in locale, con gli emulatori Firebase — nessun dato reale)

Requisiti: Java, `npm i -g firebase-tools`, Playwright con Chromium, e nella cartella `test/` `npm i @firebase/rules-unit-testing firebase`.

Prima di tutto copia le regole nella cartella dei test (l'emulatore le vuole lì): `cp firestore.rules test/`

**Regole di sicurezza** (60 controlli):
```bash
cd test && firebase emulators:exec --project demo-drinkave --only firestore "node regole.mjs ../firestore.rules"
```

**Percorso completo dell'app** (34 controlli: gestore, cliente, menu, bottiglie, prenotazioni, archivio):
```bash
VITE_EMULATORI=1 VITE_FIREBASE_PROJECT_ID=demo-drinkave VITE_FIREBASE_AUTH_DOMAIN=demo-drinkave.firebaseapp.com npx vite build --outDir /tmp/emu-dist
(cd /tmp/emu-dist && python3 -m http.server 5176 &)
cd test && firebase emulators:exec --project demo-drinkave --only firestore,auth "node e2e-emulatori.cjs"
```
`VITE_EMULATORI=1` collega l'app agli emulatori: non va mai usato per il sito pubblicato.
