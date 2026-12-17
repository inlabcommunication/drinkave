// Prenotazione inserita a mano dal gestore (telefono, di persona). Solo admin.
// Per un evento occupa i posti come quelle dei clienti.
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { app, corpo, isAdmin, testo, uidDa, type Req, type Res } from './_firebase.js';

const nuovoId = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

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
  if (!(await isAdmin(db, uid))) return res.status(403).json({ errore: 'Non autorizzato' });

  const b = corpo(req);
  const nome = testo(b.nome, 130);
  const telefono = testo(b.telefono, 20);
  const note = testo(b.note, 300);
  const data = Number(b.data);
  const persone = Math.max(1, Math.min(200, Math.round(Number(b.persone) || 1)));
  const eventoId = testo(b.eventoId, 60);
  if (!nome) return res.status(400).json({ errore: 'Il nome è obbligatorio.' });
  if (!/^\+?\d{6,15}$/.test(telefono.replace(/[\s.-]/g, ''))) return res.status(400).json({ errore: 'Inserisci un numero di telefono valido.' });
  if (!eventoId && !(data > 0)) return res.status(400).json({ errore: 'Data e ora sono obbligatorie.' });

  // Cliente registrato scelto dai suggerimenti: la prenotazione compare nel suo profilo.
  let clienteUid = '';
  const clienteId = testo(b.clienteId, 128);
  if (clienteId && /^[A-Za-z0-9]+$/.test(clienteId)) {
    const c = await db.doc(`clienti/${clienteId}`).get();
    if (c.exists && String(c.data()?.telefono ?? '').replace(/\D/g, '').endsWith(telefono.replace(/\D/g, '').slice(-9))) clienteUid = clienteId;
  }

  const id = nuovoId();
  const base = {
    uid: clienteUid,
    nome,
    telefono: telefono.replace(/[\s.-]/g, ''),
    persone,
    note,
    stato: 'confermata',
    creata: FieldValue.serverTimestamp(),
    manuale: true,
    creataDa: uid,
  };

  if (!eventoId) {
    await db.doc(`prenotazioni/${id}`).set({ ...base, tipo: 'tavolo', data: Math.round(data), eventoId: '', eventoTitolo: '' });
    return res.status(200).json({ id });
  }

  try {
    await db.runTransaction(async (tx) => {
      const ref = db.doc(`eventi/${eventoId}`);
      const s = await tx.get(ref);
      if (!s.exists) throw new Error('Evento non trovato.');
      const e = s.data()!;
      tx.set(db.doc(`prenotazioni/${id}`), { ...base, tipo: 'evento', data: e.data, eventoId, eventoTitolo: e.titolo });
      tx.update(ref, { postiPrenotati: (e.postiPrenotati ?? 0) + persone });
    });
  } catch (e) {
    return res.status(400).json({ errore: (e as Error).message });
  }
  return res.status(200).json({ id });
}
