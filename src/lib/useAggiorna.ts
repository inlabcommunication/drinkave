import { useEffect, useRef } from 'react';

/** Evento interno: "ricarica i dati" (arriva dal service worker quando si apre o riceve una notifica). */
export const EVENTO_AGGIORNA = 'drinkave:aggiorna';

// Messaggi dal service worker → evento interno.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.tipo === 'aggiorna') window.dispatchEvent(new Event(EVENTO_AGGIORNA));
  });
}

/**
 * Ricarica i dati quando servono davvero: app riaperta o tornata in primo piano, notifica toccata o ricevuta,
 * e ogni `ogniMs` mentre la pagina è visibile.
 */
export function useAggiorna(ricarica: () => void, ogniMs = 30_000) {
  const rif = useRef(ricarica);
  rif.current = ricarica;
  useEffect(() => {
    let ultimo = Date.now();
    const vai = () => {
      if (Date.now() - ultimo < 1500) return; // evita doppie ricariche ravvicinate
      ultimo = Date.now();
      rif.current();
    };
    const visibile = () => document.visibilityState === 'visible' && vai();
    document.addEventListener('visibilitychange', visibile);
    window.addEventListener('focus', vai);
    window.addEventListener(EVENTO_AGGIORNA, vai);
    const t = setInterval(() => document.visibilityState === 'visible' && vai(), ogniMs);
    return () => {
      document.removeEventListener('visibilitychange', visibile);
      window.removeEventListener('focus', vai);
      window.removeEventListener(EVENTO_AGGIORNA, vai);
      clearInterval(t);
    };
  }, [ogniMs]);
}
