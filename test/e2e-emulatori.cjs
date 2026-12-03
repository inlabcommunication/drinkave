const { chromium, devices } = require('playwright');
const U = 'http://localhost:5176/'; const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1'; const FS = 'http://127.0.0.1:8085/v1/projects/demo-drinkave/databases/(default)/documents';
let ok = 0, ko = 0; const log = (cond, msg) => { cond ? ok++ : ko++; console.log((cond ? '✓ ' : '✗ ') + msg); };
const post = (u, b, h = {}) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b) }).then(r => r.json());
const patch = (path, fields) => fetch(`${FS}/${path}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }, body: JSON.stringify({ fields }) }).then(r => r.json());
(async () => {
  // gestore: utente + documento admins
  const adm = await post(`${AUTH}/accounts:signUp?key=x`, { email: 'gestore@drinkave.it', password: 'Gestore123', returnSecureToken: true });
  await patch(`admins/${adm.localId}`, { nome: { stringValue: 'Titolare' } });
  const b = await chromium.launch();
  const errs = [];
  const nuova = async (dev) => { const c = await b.newContext({ ...devices[dev] }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); return p; };
  const g = await nuova('Pixel 7');   // gestore
  const c = await nuova('iPhone 13'); // cliente
  const w = (p, ms = 900) => p.waitForTimeout(ms);

  // --- GESTORE: accesso, parola, menu, bottiglia, evento
  await g.goto(U + '#/area'); await w(g);
  await g.click('role=tab[name="Accedi"]'); await g.click('text=Sono un gestore');
  await g.fill('input[type=email]', 'gestore@drinkave.it'); await g.fill('input[type=password]', 'sbagliata');
  await g.click('button:has-text("Entra in gestione")'); await w(g);
  log((await g.textContent('.msg.err').catch(() => '')).includes('non corrette'), 'gestore: password sbagliata rifiutata');
  await g.fill('input[type=password]', 'Gestore123'); await g.click('button:has-text("Entra in gestione")'); await w(g, 1500);
  log(g.url().includes('#/gestione') && (await g.textContent('h2')) === 'Panoramica', 'gestore: accesso con email e password → Panoramica');
  log((await g.locator('.card.urgente').allTextContents()).some(t => t.includes('menu definitivo')), 'gestore: promemoria "pubblica il menu definitivo"');
  await g.goto(U + '#/gestione/menu'); await w(g);
  await g.click('button:has-text("Pubblica il menu definitivo")'); await w(g, 1200);
  log((await g.textContent('.msg')).includes('pubblicato'), 'gestore: menu definitivo pubblicato con un tocco');
  await g.goto(U + '#/gestione/parola'); await w(g);
  await g.fill('input[maxlength="60"]', 'Contrabbando'); await g.uncheck('.check input'); await g.click('text=Salva parola'); await w(g);
  log((await g.textContent('.msg')).includes('aggiornata'), 'gestore: parola d’ordine salvata');
  await g.goto(U + '#/gestione/bottiglie'); await w(g);
  await g.click('text=Nuova bottiglia'); await g.fill('input[placeholder^="Es. Primitivo"]', 'Primitivo di Manduria');
  await g.click('button:has-text("Salva")'); await w(g, 1200);
  log((await g.locator('.card.stack h3').allTextContents()).includes('Primitivo di Manduria'), 'gestore: bottiglia creata (60 €, 6 calici)');
  await g.goto(U + '#/gestione/prenotazioni'); await w(g); await g.click('role=tab[name="Eventi"]'); await w(g, 500);
  await g.click('text=Nuovo evento'); await g.fill('input[placeholder="Es. Vino & Convivio"]', 'Vinili & Convivio');
  await g.fill('input[type=number] >> nth=0', '4'); await g.click('button:has-text("Salva")'); await w(g, 1200);
  log((await g.locator('.pren strong').allTextContents()).includes('Vinili & Convivio'), 'gestore: evento creato (4 posti)');

  // --- CLIENTE: pubblico, registrazione, parola, menu
  await c.goto(U); await w(c, 1500);
  log((await c.locator('.highlights a').allTextContents()).join(',').includes('Bottiglie'), 'cliente: cerchio Bottiglie visibile perché c’è una bottiglia');
  await c.goto(U + '#/menu'); await w(c, 1200);
  log((await c.textContent('h1')) === 'Affinità clandestine' && (await c.locator('.voce').count()) === 20, 'cliente: menu definitivo visibile (20 voci)');
  log((await c.locator('.prezzo').first().textContent()) === '€ 11', 'cliente: prezzi visibili (Fermento Eretico € 11)');
  await c.goto(U + '#/area'); await w(c);
  await c.fill('input[autocomplete=given-name]', 'Mario'); await c.fill('input[autocomplete=family-name]', 'Rossi');
  await c.fill('input[type=tel]', '333 123 4567'); await c.fill('input[type=password]', 'segreta1');
  await c.click('button[type=submit]'); await w(c, 400);
  log((await c.textContent('.msg.err')).includes('maggiorenne'), 'cliente: registrazione bloccata senza dichiarazione privacy/maggiore età');
  await c.check('.check >> nth=0 >> input'); await c.click('button[type=submit]'); await w(c, 2500);
  log((await c.textContent('.word').catch(() => '')) === 'Contrabbando', 'cliente: registrato, vede la parola d’ordine');

  // --- CLIENTE: bottiglia condivisa
  await c.goto(U + '#/bottiglie'); await w(c);
  await c.click('.bottle-card'); await w(c);
  await c.click('[aria-label="Più"]'); await c.click('text=/Acquista 2 calici/'); await c.click('button:has-text("Conferma")'); await w(c, 1500);
  log((await c.textContent('.msg.ok').catch(() => '')).includes('2 calici'), 'cliente: prende 2 calici');
  for (let i = 0; i < 3; i++) { await c.click('[aria-label="Più"]'); }
  await c.click('text=/Acquista 4 calici/'); await c.click('button:has-text("Conferma")'); await w(c, 1500);
  log((await c.textContent('.pronto h2').catch(() => '')).includes('pronto ad assaggiarla'), 'cliente: bottiglia completa → "Adesso sei pronto ad assaggiarla?"');

  // --- CLIENTE: prenotazioni tavolo + evento
  await c.goto(U + '#/prenota'); await w(c);
  await c.fill('input[type=date]', new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10)); await c.click('[aria-label="Più persone"]');
  await c.fill('textarea', 'Compleanno'); await c.click('button:has-text("Richiedi il tavolo")'); await w(c, 1500);
  log((await c.textContent('.pronto h2').catch(() => '')) === 'Richiesta inviata', 'cliente: richiesta tavolo inviata');
  await c.click('role=tab[name="Eventi"]'); await w(c);
  await c.click('text=Prenota il tuo posto'); await c.click('[aria-label="Più persone"] >> nth=0');
  await c.click('button:has-text("Conferma 2 posti")'); await w(c, 1500);
  log((await c.textContent('.msg.ok').catch(() => '')).includes('Prenotato'), 'cliente: 2 posti evento prenotati');
  await c.click('[aria-label="Più persone"] >> nth=0').catch(() => {});
  await c.goto(U + '#/area'); await w(c, 1800);
  log(JSON.stringify(await c.locator('.pren .badge').allTextContents()) === JSON.stringify(['In attesa di conferma', 'Confermata']), 'cliente: profilo mostra tavolo in attesa ed evento confermato');
  log((await c.locator('.bottle-card').count()) === 1, 'cliente: profilo mostra la sua bottiglia');

  // --- GESTORE: vede tutto, conferma, rifiuta, archivia; clienti ed Excel
  await g.goto(U + '#/gestione'); await w(g, 1500);
  const urg = (await g.locator('.card.urgente').allTextContents()).join(' | ');
  log(urg.includes('prenotazioni da confermare') && urg.includes('bottiglie complete'), 'gestore: Panoramica segnala tavolo da confermare e bottiglia da stappare');
  await g.goto(U + '#/gestione/prenotazioni'); await w(g, 1200);
  log((await g.locator('.pren').count()) === 2, 'gestore: vede le 2 prenotazioni');
  await g.locator('.pren', { hasText: 'Tavolo' }).locator('button:has-text("Conferma")').click(); await w(g, 1200);
  log((await g.locator('.pren', { hasText: 'Tavolo' }).locator('.badge').textContent()) === 'Confermata', 'gestore: tavolo confermato');
  await g.click('role=tab[name="Eventi"]'); await w(g, 900);
  log((await g.locator('.pren .small.muted').first().textContent()).startsWith('2/4'), 'gestore: evento a 2/4 posti');
  await g.goto(U + '#/gestione/bottiglie'); await w(g);
  await g.click('text=Partecipanti'); await w(g, 900);
  log((await g.locator('table tbody tr').count()) === 3 && (await g.textContent('table')).includes('60'), 'gestore: partecipanti bottiglia (2 quote, totale 60 €)');
  await g.click('text=Segna come servita'); await w(g, 900);
  log((await g.locator('.badge', { hasText: 'Servita' }).count()) === 1, 'gestore: bottiglia segnata come servita');
  await g.goto(U + '#/gestione/clienti'); await w(g, 1200);
  log((await g.textContent('table')).includes('+393331234567'), 'gestore: elenco clienti con telefono');
  const [dl] = await Promise.all([g.waitForEvent('download'), g.click('text=Scarica Excel')]);
  log(dl.suggestedFilename().endsWith('.xlsx'), 'gestore: export Excel clienti');

  // --- CLIENTE: vede conferma, annulla evento → posti liberati; gestore archivia
  // (il cliente è rimasto sulla pagina profilo: aspetto l'aggiornamento automatico)
  await w(c, 32000);
  log((await c.locator('.pren', { hasText: 'Tavolo' }).locator('.badge').textContent()) === 'Confermata', 'cliente: la conferma compare da sola entro 30 secondi, senza ricaricare');
  await c.reload(); await w(c, 1800);
  const vis = await c.locator('.pren').allTextContents(); console.log('   profilo cliente:', JSON.stringify(vis));
  log((await c.locator('.pren', { hasText: 'Tavolo' }).locator('.badge').textContent()) === 'Confermata', 'cliente: vede il tavolo confermato');
  await c.locator('.pren', { hasText: 'Vinili' }).locator('button:has-text("Annulla")').click(); await w(c, 1500);
  log((await c.locator('.pren', { hasText: 'Vinili' }).locator('.badge').textContent()) === 'Annullata', 'cliente: annulla la prenotazione evento');
  await g.goto(U + '#/gestione/prenotazioni'); await w(g, 1200); await g.click('role=tab[name="Eventi"]'); await w(g, 900);
  log((await g.locator('.pren .small.muted').first().textContent()).startsWith('0/4'), 'gestore: posti evento tornati liberi (0/4)');
  await g.click('role=tab[name="Richieste"]'); await w(g, 900);
  await g.locator('.pren', { hasText: 'Vinili' }).locator('button:has-text("Archivia")').click(); await w(g, 1200);
  log(!(await g.locator('.pren', { hasText: 'Vinili' }).count()), 'gestore: prenotazione annullata archiviata');
  await c.goto(U + '#/area'); await w(c, 1800);
  log((await c.locator('.pren', { hasText: 'Vinili' }).count()) === 1, 'cliente: la prenotazione archiviata resta nel suo profilo');

  // --- CLIENTE: esce e rientra; dopo la bottiglia servita il cerchio sparisce
  await c.click('button:has-text("Esci")'); await w(c);
  await c.click('role=tab[name="Accedi"]'); await c.fill('input[type=tel]', '3331234567'); await c.fill('input[type=password]', 'segreta1');
  await c.click('button[type=submit]'); await w(c, 2000);
  log((await c.textContent('.word').catch(() => '')) === 'Contrabbando', 'cliente: esce e rientra con telefono + password');
  await c.goto(U); await w(c, 1500);
  log(!(await c.locator('.highlights a').allTextContents()).join(',').includes('Bottiglie'), 'cliente: bottiglia servita → cerchio Bottiglie nascosto');

  console.log(`\n${ok} superati, ${ko} falliti`);
  console.log('errori pagina:', errs.length ? errs : 'nessuno');
  await b.close();
  process.exit(ko ? 1 : 0);
})().catch((e) => { console.error('INTERROTTO:', e.message.split('\n')[0]); process.exit(2); });
