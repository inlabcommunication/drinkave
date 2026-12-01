import { Download, EllipsisVertical, Share, SquarePlus, X } from 'lucide-react';
import { useState } from 'react';
import { installa, isIOS, usePiattaforma } from '../lib/install';

const CHIAVE = 'drinkave.installa.chiuso';
const chiusoDiRecente = () => {
  try {
    return Date.now() - Number(localStorage.getItem(CHIAVE) || 0) < 7 * 86_400_000;
  } catch {
    return false;
  }
};

/** Invito a salvare l'app sul telefono. `compatta`: banner richiudibile (home). */
export function InstallaApp({ compatta = false }: { compatta?: boolean }) {
  const piattaforma = usePiattaforma();
  const [guida, setGuida] = useState(false);
  const [chiuso, setChiuso] = useState(() => compatta && chiusoDiRecente());

  if (piattaforma === 'installata' || (piattaforma === 'computer' && compatta) || chiuso) return null;

  async function salva() {
    if (piattaforma === 'android-pronto') {
      const ok = await installa();
      if (!ok) return;
    } else {
      setGuida(true);
    }
  }

  function chiudi() {
    try {
      localStorage.setItem(CHIAVE, String(Date.now()));
    } catch {
      /* */
    }
    setChiuso(true);
  }

  return (
    <>
      <div className="card installa">
        <img src="/icona-v2-192.png" alt="" width="52" height="52" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong>Salva Drinkave sul telefono</strong>
          <div className="muted small">Si apre come un’app, con le notifiche di eventi e parola.</div>
        </div>
        <button className="btn sm" onClick={salva}>
          <Download size={14} /> Salva
        </button>
        {compatta && (
          <button className="icon-btn chiudi" aria-label="Non ora" onClick={chiudi}>
            <X size={14} />
          </button>
        )}
      </div>
      {guida && <Guida piattaforma={piattaforma} onChiudi={() => setGuida(false)} />}
    </>
  );
}

function Guida({ piattaforma, onChiudi }: { piattaforma: string; onChiudi: () => void }) {
  let titolo = 'Salva l’app';
  let passi: React.ReactNode[] = [];
  if (piattaforma === 'in-app') {
    titolo = 'Apri nel browser';
    passi = isIOS()
      ? [
          <>Tocca i <b>tre puntini ⋯</b> in alto a destra</>,
          <>Scegli <b>Apri in browser esterno</b> (o “Apri in Safari”)</>,
          <>Da Safari tocca di nuovo <b>Salva</b> e segui i passaggi</>,
        ]
      : [
          <>Tocca i <b>tre puntini ⋮</b> in alto a destra</>,
          <>Scegli <b>Apri in Chrome</b> (o “Apri nel browser”)</>,
          <>Da Chrome tocca di nuovo <b>Salva</b></>,
        ];
  } else if (piattaforma === 'ios') {
    titolo = 'Salva su iPhone';
    passi = [
      <>Tocca <b>Condividi</b> <Share size={16} className="inline" /> nella barra di Safari (in basso o in alto)</>,
      <>Scorri e tocca <b>Aggiungi alla schermata Home</b> <SquarePlus size={16} className="inline" /></>,
      <>Tocca <b>Aggiungi</b> in alto a destra: trovi Drinkave tra le tue app</>,
    ];
  } else if (piattaforma === 'android-manuale') {
    titolo = 'Salva su Android';
    passi = [
      <>Tocca il menu <b>⋮</b> <EllipsisVertical size={16} className="inline" /> in alto a destra del browser</>,
      <>Scegli <b>Installa app</b> oppure <b>Aggiungi a schermata Home</b></>,
      <>Conferma: trovi Drinkave tra le tue app</>,
    ];
  } else {
    titolo = 'Salva sul computer';
    passi = [
      <>In Chrome o Edge clicca l’icona <b>Installa</b> nella barra dell’indirizzo</>,
      <>Oppure apri questo sito dal telefono e tocca <b>Salva</b></>,
    ];
  }
  return (
    <div className="guida-sfondo" role="dialog" aria-modal="true" aria-label={titolo} onClick={onChiudi}>
      <div className="guida card" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h3>{titolo}</h3>
          <span className="spacer" />
          <button className="icon-btn" aria-label="Chiudi" onClick={onChiudi}><X size={16} /></button>
        </div>
        <ol className="guida-passi">
          {passi.map((p, i) => (
            <li key={i}><span className="num">{i + 1}</span><span>{p}</span></li>
          ))}
        </ol>
        {piattaforma === 'ios' && <div className="guida-freccia" aria-hidden="true">↓</div>}
        <button className="btn ghost block" onClick={onChiudi}>Ho capito</button>
      </div>
    </div>
  );
}
