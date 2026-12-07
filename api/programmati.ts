// Uscite programmate: invia la notifica delle playlist uscite e non ancora annunciate.
// Lo chiamano un controllo automatico ogni 10 minuti (GitHub) e l'app quando viene aperta.
// Non serve una chiave: fa solo ciò che è già stato programmato in gestione, una volta sola.
import { getFirestore } from 'firebase-admin/firestore';
import { app, invia, tokenDi, type Req, type Res } from './_firebase.js';

interface Voce {
  id: string;
  titolo: string;
  descrizione?: string;
  pubblicata: boolean;
  uscita?: number;
  notifica?: boolean;
  notificata?: boolean;
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST' && req.method !== 'GET') return res.status(405).json({ errore: 'Metodo non consentito' });
  let a;
  try {
    a = app();
  } catch (e) {
    return res.status(500).json({ errore: (e as Error).message });
  }
  const db = getFirestore(a);
  const ref = db.doc('contenuti/playlist');
  const ora = Date.now();

  // Segna come "notificate" quelle da annunciare (in una transazione: mai due volte).
  const daAnnunciare = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const voci = ((s.data()?.voci as Voce[]) ?? []).slice();
    const pronte = voci.filter((v) => v.pubblicata && v.notifica && !v.notificata && (!v.uscita || v.uscita <= ora));
    if (!pronte.length) return [];
    tx.update(ref, { voci: voci.map((v) => (pronte.some((p) => p.id === v.id) ? { ...v, notificata: true } : v)) });
    return pronte;
  });
  if (!daAnnunciare.length) return res.status(200).json({ annunciate: 0 });

  const tokens = await tokenDi(db);
  const risultati = [];
  for (const v of daAnnunciare) {
    const r = await invia(db, a, tokens, `Nuova playlist: ${v.titolo}`.slice(0, 80), (v.descrizione || 'Ascoltala ora nell’app Drinkave.').slice(0, 240), '/#/playlist');
    risultati.push({ titolo: v.titolo, ...r });
  }
  return res.status(200).json({ annunciate: daAnnunciare.length, risultati });
}
