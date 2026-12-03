import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import firebase from 'firebase/compat/app';
const FV = firebase.firestore.FieldValue;
const env = await initializeTestEnvironment({ projectId: 'demo-drinkave', firestore: { rules: readFileSync(process.argv[2], 'utf8'), host: '127.0.0.1', port: 8085 } });
let ok = 0, ko = 0;
async function t(name, p) { try { await p; ok++; console.log('✓', name); } catch (e) { ko++; console.log('✗', name, e.message?.slice(0, 160)); } }

await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  await db.doc('admins/adm').set({ nome: 'T' });
  await db.doc('segreto/parola').set({ parola: 'Gatsby' });
  await db.doc('bottiglie/b1').set({ nome: 'Primitivo', categoria: 'Vino rosso', descrizione: '', immagine: '', prezzo: 60, parti: 6, partiPrese: 4, stato: 'aperta', pubblicata: true, creata: 1, ultimaQuota: '' });
  await db.doc('eventi/e1').set({ titolo: 'Vino', descrizione: '', immagine: '', data: Date.now() + 3 * 86400000, posti: 10, postiPrenotati: 8, prezzo: 35, pubblicato: true, ultimaPrenotazione: '' });
  await db.doc('eventi/e0').set({ titolo: 'Passato', descrizione: '', immagine: '', data: Date.now() - 86400000, posti: 10, postiPrenotati: 0, prezzo: 0, pubblicato: true, ultimaPrenotazione: '' });
  await db.doc('bottiglie/b2').set({ nome: 'Rum', categoria: 'Distillato', descrizione: '', immagine: '', prezzo: 90, parti: 6, partiPrese: 0, stato: 'aperta', pubblicata: true, creata: 1, ultimaQuota: '' });
});
const u1 = env.authenticatedContext('u1', { email: '393331234567@clienti.drinkave.app' }).firestore();
const u2 = env.authenticatedContext('u2', { email: '393339999999@clienti.drinkave.app' }).firestore();
const anon = env.unauthenticatedContext().firestore();
const adm = env.authenticatedContext('adm', { email: 'x@y.it' }).firestore();
const prof = (tel) => ({ nome: 'Mario', cognome: 'Rossi', telefono: tel, email: '', consensoMarketing: false, creato: FV.serverTimestamp() });

await t('anon non legge la parola', assertFails(anon.doc('segreto/parola').get()));
await t('u1 non legge la parola prima di registrarsi', assertFails(u1.doc('segreto/parola').get()));
await t('u2 non può registrarsi con il telefono di un altro', assertFails(u2.doc('clienti/u2').set(prof('+393331234567'))));
await t('u1 si registra', assertSucceeds(u1.doc('clienti/u1').set(prof('+393331234567'))));
await t('u2 si registra', assertSucceeds(u2.doc('clienti/u2').set(prof('+393339999999'))));
await t('u1 legge la parola', assertSucceeds(u1.doc('segreto/parola').get()));
await t('u1 legge il suo profilo', assertSucceeds(u1.doc('clienti/u1').get()));
await t('u1 non legge il profilo di u2', assertFails(u1.doc('clienti/u2').get()));
await t('u1 non elenca i clienti', assertFails(u1.collection('clienti').get()));
await t('admin elenca i clienti', assertSucceeds(adm.collection('clienti').get()));
await t('u1 non cambia il suo telefono', assertFails(u1.doc('clienti/u1').update({ telefono: '+393330000000' })));
await t('anon legge le bottiglie pubblicate', assertSucceeds(anon.collection('bottiglie').where('pubblicata', '==', true).get()));

const compra = (db, uid, tel, bid, q, parti, prima, opts = {}) => {
  const b = db.batch();
  b.set(db.doc('quote/' + q), { bottigliaId: bid, bottigliaNome: 'X', uid, nome: 'Mario Rossi', telefono: tel, parti, importo: opts.importo ?? (bid === 'b1' ? 10 : 15) * parti, quando: FV.serverTimestamp() });
  const nuove = prima + parti;
  b.update(db.doc('bottiglie/' + bid), { partiPrese: nuove, stato: opts.stato ?? (nuove === 6 ? 'completa' : 'aperta'), ultimaQuota: opts.ultima ?? q });
  return b.commit();
};
await t('anon non compra', assertFails(compra(anon, 'u1', '+393331234567', 'b2', 'qa', 1, 0)));
await t('importo sbagliato rifiutato', assertFails(compra(u1, 'u1', '+393331234567', 'b2', 'q0', 2, 0, { importo: 1 })));
await t('oltre le parti rifiutato', assertFails(compra(u1, 'u1', '+393331234567', 'b1', 'q0', 3, 4)));
await t('stato falso rifiutato', assertFails(compra(u1, 'u1', '+393331234567', 'b1', 'q0', 1, 4, { stato: 'completa' })));
await t('quota a nome di altri rifiutata', assertFails(compra(u1, 'u2', '+393339999999', 'b2', 'q0', 1, 0)));
await t('aggiornare la bottiglia senza quota rifiutato', assertFails(u1.doc('bottiglie/b2').update({ partiPrese: 3, stato: 'aperta', ultimaQuota: 'nessuna' })));
await t('u1 prende 1 calice di b2', assertSucceeds(compra(u1, 'u1', '+393331234567', 'b2', 'q1', 1, 0)));
await t('stessa quota riusata rifiutata', assertFails(compra(u1, 'u1', '+393331234567', 'b2', 'q1', 1, 1)));
await t('u2 prende 2 calici di b1 e la completa', assertSucceeds(compra(u2, 'u2', '+393339999999', 'b1', 'q2', 2, 4)));
await t('b1 completa: altri acquisti rifiutati', assertFails(compra(u1, 'u1', '+393331234567', 'b1', 'q3', 1, 6, { stato: 'completa' })));
await t('u1 non cambia prezzo', assertFails(u1.doc('bottiglie/b2').update({ prezzo: 1 })));
await t('u1 legge le sue quote', assertSucceeds(u1.collection('quote').where('uid', '==', 'u1').get()));
await t('u1 non legge tutte le quote', assertFails(u1.collection('quote').get()));
await t('u1 non legge la quota di u2', assertFails(u1.doc('quote/q2').get()));
await t('admin legge le quote di una bottiglia', assertSucceeds(adm.collection('quote').where('bottigliaId', '==', 'b1').get()));
await t('admin segna servita', assertSucceeds(adm.doc('bottiglie/b1').update({ stato: 'servita' })));
await t('u1 non scrive il menu', assertFails(u1.doc('contenuti/menu').set({ categorie: [] })));
await t('u1 con transazione (come l\'app) prende 2 calici di b2', assertSucceeds(u1.runTransaction(async (tx) => {
  const s = await tx.get(u1.doc('bottiglie/b2')); const d = s.data();
  tx.set(u1.doc('quote/q9'), { bottigliaId: 'b2', bottigliaNome: d.nome, uid: 'u1', nome: 'Mario Rossi', telefono: '+393331234567', parti: 2, importo: Math.round(d.prezzo / d.parti * 2 * 100) / 100, quando: FV.serverTimestamp() });
  tx.update(u1.doc('bottiglie/b2'), { partiPrese: d.partiPrese + 2, stato: 'aperta', ultimaQuota: 'q9' });
})));

// ---------- Prenotazioni ----------
const EV = Date.now() + 3 * 86400000;
await env.withSecurityRulesDisabled(async (c) => { await c.firestore().doc('eventi/e1').update({ data: EV }); });
const pren = (o) => ({ tipo: 'tavolo', uid: 'u1', nome: 'Mario Rossi', telefono: '+393331234567', data: Date.now() + 86400000, persone: 2, note: '', eventoId: '', eventoTitolo: '', stato: 'richiesta', creata: FV.serverTimestamp(), ...o });
await t('anon non prenota tavolo', assertFails(anon.doc('prenotazioni/t0').set(pren({}))));
await t('u1 prenota tavolo', assertSucceeds(u1.doc('prenotazioni/t1').set(pren({}))));
await t('tavolo già confermato da sé rifiutato', assertFails(u1.doc('prenotazioni/t2').set(pren({ stato: 'confermata' }))));
await t('tavolo nel passato rifiutato', assertFails(u1.doc('prenotazioni/t3').set(pren({ data: Date.now() - 3600000 }))));
await t('tavolo a nome di altri rifiutato', assertFails(u1.doc('prenotazioni/t4').set(pren({ uid: 'u2', telefono: '+393339999999' }))));
await t('troppe persone rifiutato', assertFails(u1.doc('prenotazioni/t5').set(pren({ persone: 40 }))));
await t('u1 legge le sue prenotazioni', assertSucceeds(u1.collection('prenotazioni').where('uid', '==', 'u1').get()));
await t('u2 non legge la prenotazione di u1', assertFails(u2.doc('prenotazioni/t1').get()));
await t('u1 non si conferma da solo', assertFails(u1.doc('prenotazioni/t1').update({ stato: 'confermata' })));
await t('admin conferma tavolo', assertSucceeds(adm.doc('prenotazioni/t1').update({ stato: 'confermata' })));
await t('u1 annulla il suo tavolo', assertSucceeds(u1.doc('prenotazioni/t1').update({ stato: 'annullata' })));
await t('admin legge prenotazioni da oggi', assertSucceeds(adm.collection('prenotazioni').where('data', '>=', 0).orderBy('data').get()));

const prenEv = (db, uid, tel, pid, persone, prima, o = {}) => {
  const b = db.batch();
  b.set(db.doc('prenotazioni/' + pid), pren({ tipo: 'evento', uid, telefono: tel, data: o.data ?? EV, persone, eventoId: o.ev ?? 'e1', eventoTitolo: 'Vino', stato: 'confermata' }));
  b.update(db.doc('eventi/' + (o.ev ?? 'e1')), { postiPrenotati: prima + persone, ultimaPrenotazione: pid });
  return b.commit();
};
await t('evento: oltre i posti rifiutato', assertFails(prenEv(u1, 'u1', '+393331234567', 'p0', 3, 8)));
await t('evento: data diversa rifiutata', assertFails(prenEv(u1, 'u1', '+393331234567', 'p0', 1, 8, { data: EV + 1000 })));
await t('evento passato rifiutato', assertFails(prenEv(u1, 'u1', '+393331234567', 'p0', 1, 0, { ev: 'e0', data: Date.now() - 86400000 })));
await t('evento: posti senza prenotazione rifiutato', assertFails(u1.doc('eventi/e1').update({ postiPrenotati: 9, ultimaPrenotazione: 'zz' })));
await t('u1 prenota 2 posti evento', assertSucceeds(prenEv(u1, 'u1', '+393331234567', 'p1', 2, 8)));
await t('evento pieno: u2 rifiutato', assertFails(prenEv(u2, 'u2', '+393339999999', 'p2', 1, 10)));
await t('u2 non annulla la prenotazione di u1', assertFails((() => { const b = u2.batch(); b.update(u2.doc('prenotazioni/p1'), { stato: 'annullata' }); b.update(u2.doc('eventi/e1'), { postiPrenotati: 8, ultimaPrenotazione: 'p1' }); return b.commit(); })()));
await t('u1 non libera più posti del dovuto', assertFails((() => { const b = u1.batch(); b.update(u1.doc('prenotazioni/p1'), { stato: 'annullata' }); b.update(u1.doc('eventi/e1'), { postiPrenotati: 5, ultimaPrenotazione: 'p1' }); return b.commit(); })()));
await t('annullare senza liberare i posti rifiutato', assertFails(u1.doc('prenotazioni/p1').update({ stato: 'annullata' })));
await t('u1 annulla evento e libera i posti (transazione come l\'app)', assertSucceeds(u1.runTransaction(async (tx) => {
  const e = await tx.get(u1.doc('eventi/e1')); await tx.get(u1.doc('prenotazioni/p1'));
  tx.update(u1.doc('prenotazioni/p1'), { stato: 'annullata' });
  tx.update(u1.doc('eventi/e1'), { postiPrenotati: e.data().postiPrenotati - 2, ultimaPrenotazione: 'p1' });
})));
await t('doppio annullamento rifiutato', assertFails((() => { const b = u1.batch(); b.update(u1.doc('prenotazioni/p1'), { stato: 'annullata' }); b.update(u1.doc('eventi/e1'), { postiPrenotati: 6, ultimaPrenotazione: 'p1' }); return b.commit(); })()));
await t('u2 prenota con transazione (come l\'app)', assertSucceeds(u2.runTransaction(async (tx) => {
  const e = await tx.get(u2.doc('eventi/e1')); const d = e.data();
  tx.set(u2.doc('prenotazioni/p3'), pren({ tipo: 'evento', uid: 'u2', telefono: '+393339999999', data: d.data, persone: 2, eventoId: 'e1', eventoTitolo: d.titolo, stato: 'confermata' }));
  tx.update(u2.doc('eventi/e1'), { postiPrenotati: d.postiPrenotati + 2, ultimaPrenotazione: 'p3' });
})));
await t('anon legge eventi pubblicati', assertSucceeds(anon.collection('eventi').where('pubblicato', '==', true).get()));
await t('u1 non modifica titolo evento', assertFails(u1.doc('eventi/e1').update({ titolo: 'x' })));

await t('token push con il proprio uid', assertSucceeds(u1.doc('pushTokens/tokA').set({ token: 'tokA', creato: FV.serverTimestamp(), uid: 'u1' })));
await t('token push senza uid', assertSucceeds(u1.doc('pushTokens/tokB').set({ token: 'tokB', creato: FV.serverTimestamp() })));
await t('token push con uid di altri rifiutato', assertFails(u1.doc('pushTokens/tokC').set({ token: 'tokC', creato: FV.serverTimestamp(), uid: 'u2' })));
await t('token push illeggibile', assertFails(u1.doc('pushTokens/tokA').get()));
console.log(`\n${ok} superati, ${ko} falliti`);
await env.cleanup();
process.exit(ko ? 1 : 0);
