import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Script principale caricato adesso (cambia nome a ogni nuova versione pubblicata). */
const scriptAttuale = () =>
  (document.querySelector('script[type="module"][src*="/assets/index-"]') as HTMLScriptElement | null)?.src.split('/assets/')[1] ?? null;

/** Controlla se è uscita una nuova versione dell'app e propone di aggiornare. */
export function Aggiornamento() {
  const [nuova, setNuova] = useState(false);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    const mio = scriptAttuale();
    if (!mio) return;
    let ultimo = 0;
    const controlla = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - ultimo < 60_000) return;
      ultimo = Date.now();
      try {
        const html = await (await fetch('/', { cache: 'no-store' })).text();
        const online = html.match(/\/assets\/(index-[^"']+\.js)/)?.[1];
        if (online && online !== mio) setNuova(true);
      } catch {
        /* offline: riprova più tardi */
      }
    };
    controlla();
    document.addEventListener('visibilitychange', controlla);
    const t = setInterval(controlla, 5 * 60_000);
    return () => {
      document.removeEventListener('visibilitychange', controlla);
      clearInterval(t);
    };
  }, []);

  if (!nuova) return null;
  return (
    <div className="aggiornamento" role="status">
      <span>È disponibile un aggiornamento dell’app</span>
      <button className="btn sm" onClick={() => window.location.reload()}>
        <RefreshCw size={14} /> Aggiorna
      </button>
    </div>
  );
}
