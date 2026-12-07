import { BellRing, Send } from 'lucide-react';
import { attivaNotifiche, messaggioPush, provaNotifica, statoNotifiche } from '../lib/push';
import { diagnosticaPush } from '../lib/diag';
import { isIOS, isStandalone } from '../lib/install';
import { useState } from 'react';
import type { Backend } from '../lib/backend';

const destinazioni = [
  { v: '/#/', l: 'Home' },
  { v: '/#/menu', l: 'Menu' },
  { v: '/#/prenota', l: 'Prenota un tavolo' },
  { v: '/#/prenota/eventi', l: 'Eventi' },
  { v: '/#/bottiglie', l: 'Bottiglia condivisa' },
  { v: '/#/news', l: 'News' },
  { v: '/#/playlist', l: 'Playlist' },
  { v: '/#/podcast', l: 'Podcast' },
  { v: '/#/area', l: 'Profilo (parola d’ordine)' },
];

export default function NotificheAdmin({ b }: { b: Backend }) {
  const [titolo, setTitolo] = useState('');
  const [testo, setTesto] = useState('');
  const [link, setLink] = useState('/#/');
  const [busy, setBusy] = useState(false);
  const [stato, setStato] = useState<{ ok: boolean; testo: string } | null>(null);

  async function invia() {
    if (!titolo.trim()) return setStato({ ok: false, testo: 'Scrivi almeno il titolo.' });
    if (!confirm('Inviare la notifica a tutti i dispositivi iscritti?')) return;
    setBusy(true);
    setStato(null);
    try {
      const r = await b.inviaNotifica(titolo.trim(), testo.trim(), link);
      setStato({ ok: true, testo: `Notifica inviata a ${r.inviate} dispositivi${r.errori ? ` (${r.errori} non raggiungibili)` : ''}.` });
      setTitolo('');
      setTesto('');
    } catch (e) {
      setStato({ ok: false, testo: e instanceof Error ? e.message : 'Invio non riuscito.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <AvvisiGestore b={b} />
      <h2 style={{ marginTop: 10 }}>Invia notifica</h2>
      <p className="muted small">Arriva a tutti quelli che hanno attivato le notifiche nell’app.</p>
      <div className="card stack">
        <label className="field">
          <span>Titolo</span>
          <input value={titolo} onChange={(e) => setTitolo(e.target.value)} maxLength={80} placeholder="Stasera jazz dal vivo" />
        </label>
        <label className="field">
          <span>Messaggio</span>
          <textarea value={testo} onChange={(e) => setTesto(e.target.value)} maxLength={240} rows={3} placeholder="Dalle 22, posti limitati." />
        </label>
        <label className="field">
          <span>Apre la sezione</span>
          <select value={link} onChange={(e) => setLink(e.target.value)}>
            {destinazioni.map((d) => <option key={d.v} value={d.v}>{d.l}</option>)}
          </select>
        </label>
        {b.demo && <div className="msg info">Modalità demo: la notifica viene mostrata solo su questo dispositivo.</div>}
        {stato && <div className={`msg ${stato.ok ? 'ok' : 'err'}`}>{stato.testo}</div>}
        <button className="btn" onClick={invia} disabled={busy}><Send size={16} /> {busy ? 'Invio…' : 'Invia a tutti'}</button>
      </div>
    </div>
  );
}

const CHIAVE_ATTIVI = 'drinkave.avvisiGestore';
const leggiAttivi = () => {
  try {
    return localStorage.getItem(CHIAVE_ATTIVI) === '1' && statoNotifiche() === 'attive';
  } catch {
    return false;
  }
};

/** Il gestore attiva su questo dispositivo gli avvisi delle nuove prenotazioni. */
function AvvisiGestore({ b }: { b: Backend }) {
  const [attivi, setAttivi] = useState(leggiAttivi);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const iosDaInstallare = isIOS() && !isStandalone();

  async function attiva() {
    setBusy(true);
    setMsg(null);
    const r = await attivaNotifiche().catch(() => 'errore' as const);
    if (r === 'attivate') {
      try {
        localStorage.setItem(CHIAVE_ATTIVI, '1');
      } catch {
        /* */
      }
      setAttivi(true);
    } else {
      setMsg(r === 'errore' && diagnosticaPush.errore ? `${messaggioPush[r]} (dettaglio: ${diagnosticaPush.errore})` : messaggioPush[r]);
    }
    setBusy(false);
  }

  return (
    <div className="card stack">
      <div className="row"><BellRing size={20} color="var(--gold)" /><h3>Avvisi sul tuo telefono</h3></div>
      <p className="muted small" style={{ margin: 0 }}>
        Ricevi una notifica quando un cliente chiede un tavolo o prenota un evento. Attivala su ogni telefono che usi per gestire.
      </p>
      {iosDaInstallare ? (
        <div className="msg info">Su iPhone prima salva l’app nella schermata Home (Condividi → Aggiungi alla schermata Home), aprila da lì ed entra in Gestione → Notifiche.</div>
      ) : attivi ? (
        <>
          <div className="msg ok">✓ Avvisi attivi su questo dispositivo.</div>
          <button
            className="btn ghost sm"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await provaNotifica();
                setMsg(r.inviate ? `Notifica di prova inviata a ${r.inviate} dispositivo/i.` : 'Questo dispositivo non risulta registrato: tocca “Riattivali”.');
              } catch (e) {
                setMsg(e instanceof Error ? e.message : 'Prova non riuscita.');
              } finally {
                setBusy(false);
              }
            }}
          >
            Invia una notifica di prova
          </button>
          <button className="link-btn" style={{ textAlign: 'left' }} onClick={attiva} disabled={busy}>
            {busy ? 'Un momento…' : 'Non arrivano più? Riattivali'}
          </button>
        </>
      ) : (
        <button className="btn" disabled={busy} onClick={attiva}>
          <BellRing size={16} /> {busy ? 'Attivazione…' : 'Attiva avvisi su questo dispositivo'}
        </button>
      )}
      {msg && <div className="msg info">{msg}</div>}
    </div>
  );
}
