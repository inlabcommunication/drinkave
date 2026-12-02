// Funzioni condivise dalle API (i file che iniziano con "_" non diventano endpoint su Vercel).
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type Req = IncomingMessage & { body?: unknown; method?: string };
export type Res = ServerResponse & { status: (c: number) => Res; json: (b: unknown) => void };

export function app(): App {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Chiave mancante: su Vercel non c’è la variabile FIREBASE_SERVICE_ACCOUNT (o manca il Redeploy).');
  let json: Record<string, string>;
  try {
    json = JSON.parse(raw.trim());
  } catch {
    throw new Error('Chiave incollata male: FIREBASE_SERVICE_ACCOUNT deve contenere tutto il file JSON, dalla prima { all’ultima }.');
  }
  if (json.project_id !== 'drinkave' || !json.private_key || !json.client_email) {
    throw new Error(`Chiave non valida: il file JSON deve essere quello del progetto “drinkave” (trovato: “${json.project_id ?? '?'}”).`);
  }
  return initializeApp({ credential: cert(json) });
}

export const testo = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function corpo(req: Req): Record<string, unknown> {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body || '{}');
    } catch {
      return {};
    }
  }
  return (req.body as Record<string, unknown>) || {};
}

/** Verifica il token Firebase dell'utente che chiama; restituisce l'uid o null. */
export async function uidDa(req: Req, a: App): Promise<string | null> {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return null;
  try {
    return (await getAuth(a).verifyIdToken(token)).uid;
  } catch {
    return null;
  }
}

export async function isAdmin(db: Firestore, uid: string) {
  return (await db.doc(`admins/${uid}`).get()).exists;
}

/** Token dei dispositivi: tutti, oppure solo quelli degli utenti indicati. */
export async function tokenDi(db: Firestore, uids?: string[]): Promise<string[]> {
  if (!uids) return (await db.collection('pushTokens').get()).docs.map((d) => d.id);
  const out: string[] = [];
  for (let i = 0; i < uids.length; i += 30) {
    const s = await db.collection('pushTokens').where('uid', 'in', uids.slice(i, i + 30)).get();
    out.push(...s.docs.map((d) => d.id));
  }
  return out;
}

/** Invia a una lista di token e rimuove quelli non più validi. */
export async function invia(db: Firestore, a: App, tokens: string[], titolo: string, messaggio: string, link: string) {
  let inviate = 0;
  let errori = 0;
  const daRimuovere: string[] = [];
  const sicuro = link.startsWith('/') && !link.startsWith('//') ? link : '/';
  for (let i = 0; i < tokens.length; i += 500) {
    const gruppo = tokens.slice(i, i + 500);
    const r = await getMessaging(a).sendEachForMulticast({
      tokens: gruppo,
      data: { title: titolo, body: messaggio, link: sicuro },
      webpush: {
        headers: { Urgency: 'high', TTL: '86400' },
        // anche come "notification": alcuni browser (Safari su iPhone) la gestiscono meglio
        notification: { title: titolo, body: messaggio, icon: '/icona-v2-192.png' },
        fcmOptions: { link: sicuro },
      },
    });
    r.responses.forEach((x, j) => {
      if (x.success) return void inviate++;
      errori++;
      const code = x.error?.code || '';
      if (code.includes('registration-token-not-registered') || code.includes('invalid-argument')) daRimuovere.push(gruppo[j]);
    });
  }
  for (let i = 0; i < daRimuovere.length; i += 400) {
    const batch = db.batch();
    daRimuovere.slice(i, i + 400).forEach((t) => batch.delete(db.doc(`pushTokens/${t}`)));
    await batch.commit();
  }
  return { inviate, errori, dispositivi: tokens.length };
}
