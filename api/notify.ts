// Notifiche push inviate dalla gestione: a tutti, oppure solo a certi clienti (campo "uids").
import { getFirestore } from 'firebase-admin/firestore';
import { app, corpo, invia, isAdmin, testo, tokenDi, uidDa, type Req, type Res } from './_firebase.js';

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ errore: 'Metodo non consentito' });
  let a;
  try {
    a = app();
  } catch (e) {
    return res.status(500).json({ errore: `Notifiche non configurate sul server. ${(e as Error).message}` });
  }
  const uid = await uidDa(req, a);
  if (!uid) return res.status(401).json({ errore: 'Non autenticato' });
  const db = getFirestore(a);
  if (!(await isAdmin(db, uid))) return res.status(403).json({ errore: 'Non autorizzato' });

  const b = corpo(req);
  const titolo = testo(b.titolo, 80);
  if (!titolo) return res.status(400).json({ errore: 'Il titolo è obbligatorio.' });
  const uids = Array.isArray(b.uids) ? b.uids.filter((x): x is string => typeof x === 'string').slice(0, 300) : undefined;

  const tokens = await tokenDi(db, uids);
  const r = await invia(db, a, tokens, titolo, testo(b.testo, 240), testo(b.link, 200) || '/');
  return res.status(200).json(r);
}
