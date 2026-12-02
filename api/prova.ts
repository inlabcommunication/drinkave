// Notifica di prova ai dispositivi dell'utente che la chiede (cliente o gestore).
import { getFirestore } from 'firebase-admin/firestore';
import { app, invia, tokenDi, uidDa, type Req, type Res } from './_firebase.js';

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ errore: 'Metodo non consentito' });
  let a;
  try {
    a = app();
  } catch (e) {
    return res.status(500).json({ errore: (e as Error).message });
  }
  const uid = await uidDa(req, a);
  if (!uid) return res.status(401).json({ errore: 'Non autenticato' });
  const db = getFirestore(a);
  const tokens = await tokenDi(db, [uid]);
  const r = await invia(db, a, tokens, 'Notifica di prova ✓', 'Le notifiche di Drinkave funzionano su questo telefono.', '/#/area');
  return res.status(200).json(r);
}
