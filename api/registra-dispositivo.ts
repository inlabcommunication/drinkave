// Registra il token push del dispositivo collegandolo all'utente che ha fatto l'accesso.
// Lo fa il server, così gli avvisi mirati (al cliente, ai gestori) sanno a chi arrivare.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { app, corpo, testo, uidDa, type Req, type Res } from './_firebase.js';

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
  const token = testo(corpo(req).token, 400);
  if (!token || token.includes('/')) return res.status(400).json({ errore: 'Token non valido' });
  await getFirestore(a).doc(`pushTokens/${token}`).set({ token, uid, creato: FieldValue.serverTimestamp() });
  return res.status(200).json({ ok: true });
}
