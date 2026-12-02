// Avvisa i gestori quando un cliente fa una nuova prenotazione.
// Lo chiama l'app del cliente subito dopo aver prenotato; il server controlla che la prenotazione
// sia davvero sua, recente e non già segnalata.
import { getFirestore } from 'firebase-admin/firestore';
import { app, corpo, invia, testo, tokenDi, uidDa, type Req, type Res } from './_firebase.js';

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ errore: 'Metodo non consentito' });
  let a;
  try {
    a = app();
  } catch {
    return res.status(200).json({ inviate: 0, nota: 'notifiche non configurate' });
  }
  const uid = await uidDa(req, a);
  if (!uid) return res.status(401).json({ errore: 'Non autenticato' });

  const id = testo(corpo(req).prenotazioneId, 60);
  if (!/^[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ errore: 'Prenotazione non valida' });
  const db = getFirestore(a);
  const ref = db.doc(`prenotazioni/${id}`);

  const p = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const d = s.data();
    if (!s.exists || !d || d.uid !== uid || d.avvisato) return null;
    const creata = d.creata?.toMillis?.() ?? 0;
    if (Date.now() - creata > 10 * 60_000) return null;
    tx.update(ref, { avvisato: true });
    return d;
  });
  if (!p) return res.status(200).json({ inviate: 0 });

  const quando = new Date(p.data).toLocaleString('it-IT', {
    timeZone: 'Europe/Rome', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  const titolo = p.tipo === 'evento' ? `Nuova prenotazione: ${p.eventoTitolo}` : 'Nuova richiesta tavolo';
  const messaggio = `${p.nome} · ${p.persone} ${p.persone === 1 ? 'persona' : 'persone'} · ${quando}${p.note ? ` · “${p.note}”` : ''}`;

  const admins = (await db.collection('admins').get()).docs.map((d) => d.id);
  const tokens = await tokenDi(db, admins);
  const r = await invia(db, a, tokens, titolo, messaggio.slice(0, 240), '/#/gestione/prenotazioni');
  return res.status(200).json(r);
}
