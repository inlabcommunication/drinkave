import { useEffect, useState } from 'react';

/** Evento di Chrome/Android che permette di mostrare la finestra "Installa app". */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let differito: BeforeInstallPromptEvent | null = null;
let installata = false;
const ascoltatori = new Set<() => void>();
const avvisa = () => ascoltatori.forEach((f) => f());

// Va registrato il prima possibile: Chrome manda l'evento una volta sola, appena la pagina è installabile.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    differito = e as BeforeInstallPromptEvent;
    avvisa();
  });
  window.addEventListener('appinstalled', () => {
    installata = true;
    differito = null;
    avvisa();
  });
}

const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent);
export const isIOS = () => /iphone|ipad|ipod/i.test(ua()) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isAndroid = () => /android/i.test(ua());
/** Browser interni di Instagram / Facebook: da lì non si può salvare l'app. */
export const isInApp = () => /Instagram|FBAN|FBAV|FB_IAB|Line\//i.test(ua());
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export type Piattaforma = 'installata' | 'android-pronto' | 'android-manuale' | 'ios' | 'in-app' | 'computer';

export function usePiattaforma(): Piattaforma {
  const calcola = (): Piattaforma => {
    if (installata || isStandalone()) return 'installata';
    if (isInApp()) return 'in-app';
    if (differito) return 'android-pronto';
    if (isIOS()) return 'ios';
    if (isAndroid()) return 'android-manuale';
    return 'computer';
  };
  const [p, setP] = useState(calcola);
  useEffect(() => {
    const f = () => setP(calcola());
    ascoltatori.add(f);
    f();
    return () => void ascoltatori.delete(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return p;
}

/** Apre la finestra di installazione di Android/Chrome. */
export async function installa(): Promise<boolean> {
  if (!differito) return false;
  const e = differito;
  await e.prompt();
  const { outcome } = await e.userChoice;
  differito = null;
  if (outcome === 'accepted') installata = true;
  avvisa();
  return outcome === 'accepted';
}
