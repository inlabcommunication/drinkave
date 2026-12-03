import { useEffect, useState } from 'react';
import { backend } from './backend';
import type { Profilo } from './types';

/** Cliente loggato: undefined = sto controllando, null = non loggato. */
export function useCliente(): Profilo | null | undefined {
  const [p, setP] = useState<Profilo | null | undefined>(undefined);
  useEffect(() => {
    let stop = () => {};
    let vivo = true;
    backend().then((b) => {
      if (vivo) stop = b.onCliente(setP);
    });
    return () => {
      vivo = false;
      stop();
    };
  }, []);
  return p;
}

/** Legge il parametro ?torna= dall'indirizzo (#/area?torna=/bottiglie/abc). */
export function tornaA(): string | null {
  const q = window.location.hash.split('?')[1];
  const t = q ? new URLSearchParams(q).get('torna') : null;
  return t && t.startsWith('/') && !t.startsWith('//') ? t : null;
}

/** Gestore loggato (email + password e documento in /admins): null se non lo è. */
export function useAdmin(): { email: string } | null {
  const [a, setA] = useState<{ email: string } | null>(null);
  useEffect(() => {
    let stop = () => {};
    let vivo = true;
    backend().then((b) => {
      if (vivo) stop = b.onAdmin(setA);
    });
    return () => {
      vivo = false;
      stop();
    };
  }, []);
  return a;
}

/** True se c'è almeno una bottiglia condivisa visibile e non ancora servita (null mentre controlla). */
export function useCiSonoBottiglie(): boolean | null {
  const [si, setSi] = useState<boolean | null>(null);
  useEffect(() => {
    let vivo = true;
    const controlla = () =>
      backend()
        .then((b) => b.listBottiglie())
        .then((l) => vivo && setSi(l.some((x) => x.stato !== 'servita')))
        .catch(() => vivo && setSi(false));
    controlla();
    const t = setInterval(controlla, 120_000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);
  return si;
}
