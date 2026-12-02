import { backend } from './backend';
import type { PushResult } from './types';

export function statoNotifiche(): 'attive' | 'negate' | 'da-chiedere' | 'non-supportate' {
  if (!('Notification' in window)) return 'non-supportate';
  if (Notification.permission === 'granted') return 'attive';
  if (Notification.permission === 'denied') return 'negate';
  return 'da-chiedere';
}

export async function attivaNotifiche(): Promise<PushResult> {
  if (!('Notification' in window)) return 'non-supportate';
  // Il permesso va chiesto SUBITO, dentro il tocco dell'utente: su iPhone, se prima si aspetta altro, la richiesta viene ignorata.
  if (Notification.permission === 'default') {
    const p = await Notification.requestPermission();
    if (p !== 'granted') return 'negate';
  }
  if (Notification.permission === 'denied') return 'negate';
  return (await backend()).attivaNotifiche();
}

export async function provaNotifica() {
  return (await backend()).provaNotifica();
}

export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const messaggioPush: Record<PushResult, string> = {
  attivate: 'Notifiche attive: ti avviseremo di eventi e novità.',
  negate: 'Notifiche bloccate. Puoi riattivarle dalle impostazioni del browser.',
  'non-supportate': 'Questo browser non supporta le notifiche.',
  errore: 'Non è stato possibile attivare le notifiche. Riprova più tardi.',
  accedi: 'Accedi alla tua area per attivare le notifiche.',
};
