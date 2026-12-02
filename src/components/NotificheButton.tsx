import { Bell, BellOff, BellRing, Send } from 'lucide-react';
import { useState } from 'react';
import { ErroreUtente } from '../lib/backend';
import { diagnosticaPush } from '../lib/diag';
import { attivaNotifiche, isIOS, isStandalone, messaggioPush, provaNotifica, statoNotifiche } from '../lib/push';
import type { PushResult } from '../lib/types';
import { useCliente } from '../lib/useCliente';

/** Scheda per attivare e provare le notifiche push. */
export function NotificheCard() {
  const [stato, setStato] = useState(statoNotifiche);
  const [esito, setEsito] = useState<{ ok: boolean; testo: string } | null>(null);
  const [busy, setBusy] = useState<'attiva' | 'prova' | null>(null);

  const cliente = useCliente();
  const iosDaInstallare = isIOS() && !isStandalone();

  async function attiva() {
    setBusy('attiva');
    setEsito(null);
    let r: PushResult;
    try {
      r = await attivaNotifiche();
    } catch {
      r = 'errore';
    }
    setStato(statoNotifiche());
    setEsito({
      ok: r === 'attivate',
      testo: r === 'errore' && diagnosticaPush.errore ? `${messaggioPush[r]} (dettaglio: ${diagnosticaPush.errore})` : messaggioPush[r],
    });
    setBusy(null);
  }

  async function prova() {
    setBusy('prova');
    setEsito(null);
    try {
      const r = await provaNotifica();
      setEsito(
        r.dispositivi === 0
          ? { ok: false, testo: 'Questo telefono non risulta ancora registrato: tocca “Riattiva” qui sotto e riprova.' }
          : r.inviate > 0
            ? { ok: true, testo: `Notifica inviata (${r.inviate} su ${r.dispositivi} dispositivi). Se non la vedi, controlla che le notifiche di Drinkave siano permesse nelle impostazioni del telefono.` }
            : { ok: false, testo: 'Il telefono non accetta più le notifiche: tocca “Riattiva” qui sotto e riprova.' },
      );
    } catch (e) {
      setEsito({ ok: false, testo: e instanceof ErroreUtente ? e.message : 'Prova non riuscita. Riprova tra poco.' });
    } finally {
      setBusy(null);
    }
  }

  const icona =
    stato === 'attive' ? <BellRing size={22} color="var(--gold)" /> : stato === 'negate' ? <BellOff size={22} color="var(--muted)" /> : <Bell size={22} color="var(--gold)" />;

  let corpo;
  if (iosDaInstallare) {
    corpo = (
      <p className="muted small" style={{ margin: 0 }}>
        Su iPhone le notifiche funzionano solo dall’app salvata: tocca <strong>Condividi</strong> → <strong>Aggiungi alla schermata Home</strong>, apri
        Drinkave dall’icona, entra nel tuo profilo e attivale qui.
      </p>
    );
  } else if (cliente === null) {
    corpo = (
      <>
        <p className="muted small" style={{ margin: 0 }}>Ricevi un avviso per eventi, conferme delle prenotazioni e nuova parola d’ordine.</p>
        <a className="btn ghost" href="#/area">Accedi per attivarle</a>
      </>
    );
  } else if (stato === 'negate') {
    corpo = (
      <p className="muted small" style={{ margin: 0 }}>
        Le notifiche sono bloccate. {isIOS() ? 'Vai in Impostazioni → Notifiche → Drinkave e attiva “Consenti notifiche”.' : messaggioPush.negate}
      </p>
    );
  } else if (stato === 'non-supportate') {
    corpo = <p className="muted small" style={{ margin: 0 }}>{messaggioPush['non-supportate']}</p>;
  } else if (stato === 'attive') {
    corpo = (
      <>
        <p className="muted small" style={{ margin: 0 }}>Notifiche permesse: riceverai conferme delle prenotazioni, eventi e la nuova parola d’ordine.</p>
        <button className="btn ghost" onClick={prova} disabled={!!busy}>
          <Send size={16} /> {busy === 'prova' ? 'Invio…' : 'Invia una notifica di prova'}
        </button>
        <button className="link-btn" style={{ textAlign: 'left' }} onClick={attiva} disabled={!!busy}>
          {busy === 'attiva' ? 'Un momento…' : 'Non arrivano? Riattiva'}
        </button>
      </>
    );
  } else {
    corpo = (
      <>
        <p className="muted small" style={{ margin: 0 }}>Ricevi un avviso per conferme delle prenotazioni, eventi e nuova parola d’ordine.</p>
        <button className="btn" onClick={attiva} disabled={!!busy}>
          <Bell size={16} /> {busy === 'attiva' ? 'Attivazione…' : 'Attiva notifiche'}
        </button>
      </>
    );
  }

  return (
    <div className="card stack">
      <div className="row">
        {icona}
        <h3>Notifiche</h3>
      </div>
      {corpo}
      {esito && <div className={`msg ${esito.ok ? 'ok' : 'err'}`}>{esito.testo}</div>}
    </div>
  );
}
