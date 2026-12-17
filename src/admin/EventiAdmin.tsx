import { ArrowLeft, Download, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { GiornoBox } from '../components/MiePrenotazioni';
import { Loading } from '../components/Ui';
import type { Backend } from '../lib/backend';
import type { Evento } from '../lib/types';
import { useAggiorna } from '../lib/useAggiorna';
import { useAsync } from '../lib/useAsync';
import { euro, uid } from '../lib/util';
import { dataEvento } from '../pages/Prenota';
import { esporta, FormManuale, RigaPrenotazione } from './prenotazioniComuni';

const toLocal = (ms: number) => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const nuovo = (): Evento => {
  const d = new Date(Date.now() + 7 * 86_400_000);
  d.setHours(21, 0, 0, 0);
  return { id: uid(), titolo: '', descrizione: '', immagine: '', data: d.getTime(), posti: 30, postiPrenotati: 0, prezzo: 0, pubblicato: true };
};

export default function EventiAdmin({ b }: { b: Backend }) {
  const { data, caricamento, ricarica, aggiorna } = useAsync(() => b.listEventi(true));
  useAggiorna(aggiorna);
  const [edit, setEdit] = useState<Evento | null>(null);
  const [aperto, setAperto] = useState<string | null>(null);

  if (edit) {
    return <Editor b={b} iniziale={edit} esistente={!!data?.some((x) => x.id === edit.id)} onFine={() => { setEdit(null); ricarica(); }} />;
  }

  const evento = data?.find((e) => e.id === aperto);
  if (evento) {
    return <Dettaglio b={b} e={evento} onIndietro={() => { setAperto(null); ricarica(); }} onModifica={() => setEdit(evento)} onCambio={ricarica} />;
  }

  return (
    <div className="stack">
      <div className="row">
        <h2>Eventi</h2>
        <span className="spacer" />
        <button className="btn" onClick={() => setEdit(nuovo())}><Plus size={16} /> Nuovo evento</button>
      </div>
      <p className="muted small" style={{ margin: 0 }}>Tocca un evento per vedere le sue prenotazioni e aggiungerne a mano.</p>
      {caricamento && <Loading />}
      {data?.length === 0 && <div className="empty">Nessun evento. Creane uno.</div>}
      {data?.map((e) => (
        <button key={e.id} className="card pren evento-riga" onClick={() => setAperto(e.id)}>
          <GiornoBox ms={e.data} />
          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <div className="row" style={{ gap: 8 }}>
              <strong>{e.titolo}</strong>
              {!e.pubblicato && <span className="badge">Nascosto</span>}
              {e.data < Date.now() && <span className="badge">Passato</span>}
            </div>
            <div className="small muted">
              {e.postiPrenotati}/{e.posti} posti · {e.prezzo ? `${euro(e.prezzo)} a persona` : 'ingresso libero'}
            </div>
            <div className="progress" style={{ marginTop: 6 }}><span style={{ width: `${Math.min(100, (e.postiPrenotati / e.posti) * 100)}%` }} /></div>
          </div>
          <Users size={18} color="var(--gold)" />
        </button>
      ))}
    </div>
  );
}

function Dettaglio({ b, e, onIndietro, onModifica, onCambio }: { b: Backend; e: Evento; onIndietro: () => void; onModifica: () => void; onCambio: () => void }) {
  const pren = useAsync(() => b.listPrenotazioniEvento(e.id), [e.id]);
  useAggiorna(pren.aggiorna);
  const aggiorna = () => {
    pren.ricarica();
    onCambio();
  };
  const attive = (pren.data ?? []).filter((p) => p.stato === 'confermata' || p.stato === 'richiesta');
  const persone = attive.reduce((s, p) => s + p.persone, 0);

  return (
    <div className="stack">
      <button className="back" style={{ background: 'none', border: 0, cursor: 'pointer', alignSelf: 'flex-start' }} onClick={onIndietro}>
        <ArrowLeft size={14} /> Tutti gli eventi
      </button>
      <div className="card pren">
        <GiornoBox ms={e.data} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>{e.titolo}</h3>
          <div className="small muted">{dataEvento(e.data)}</div>
          <div className="small" style={{ marginTop: 4 }}>
            <strong>{e.postiPrenotati}/{e.posti}</strong> posti occupati · {e.prezzo ? `${euro(e.prezzo)} a persona` : 'ingresso libero'}
            {!e.pubblicato && ' · nascosto'}
          </div>
          <div className="progress" style={{ marginTop: 6 }}><span style={{ width: `${Math.min(100, (e.postiPrenotati / e.posti) * 100)}%` }} /></div>
        </div>
        <button className="icon-btn" title="Modifica evento" onClick={onModifica}><Pencil size={16} /></button>
        <button
          className="icon-btn"
          title="Elimina evento"
          onClick={async () => {
            if (confirm(`Eliminare “${e.titolo}”?${e.postiPrenotati ? ' Ci sono già prenotazioni: avvisa i clienti.' : ''}`)) {
              await b.deleteEvento(e.id);
              onIndietro();
            }
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <FormManuale b={b} evento={e} onFatto={aggiorna} />

      <div className="row">
        <div className="eyebrow">Prenotazioni · {attive.length} ({persone} persone)</div>
        <span className="spacer" />
        <button className="btn ghost sm" disabled={!pren.data?.length} onClick={() => esporta(pren.data ?? [], `evento-${e.titolo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)}>
          <Download size={14} /> Excel
        </button>
      </div>
      {pren.caricamento && <Loading />}
      {pren.data?.length === 0 && <div className="empty">Ancora nessuna prenotazione per questo evento.</div>}
      {pren.data?.map((p) => <RigaPrenotazione key={p.id} p={p} b={b} onCambio={aggiorna} mostraEvento={false} />)}
    </div>
  );
}

function Editor({ b, iniziale, esistente, onFine }: { b: Backend; iniziale: Evento; esistente: boolean; onFine: () => void }) {
  const [edit, setEdit] = useState(iniziale);
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Evento>) => setEdit({ ...edit, ...p });

  async function salva() {
    if (!edit.titolo.trim()) return setErrore('Il titolo è obbligatorio.');
    if (!(edit.posti >= 1)) return setErrore('Indica quanti posti ci sono.');
    setBusy(true);
    setErrore(null);
    try {
      await b.saveEvento({ ...edit, titolo: edit.titolo.trim() });
      onFine();
    } catch {
      setErrore('Salvataggio non riuscito.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card stack" style={{ maxWidth: 640 }}>
      <h3>{esistente ? 'Modifica evento' : 'Nuovo evento'}</h3>
      <label className="field"><span>Titolo *</span><input value={edit.titolo} onChange={(e) => set({ titolo: e.target.value })} maxLength={100} placeholder="Es. Vino & Convivio" /></label>
      <label className="field"><span>Data e ora</span><input type="datetime-local" value={toLocal(edit.data)} onChange={(e) => e.target.value && set({ data: new Date(e.target.value).getTime() })} /></label>
      <div className="grid2">
        <label className="field"><span>Posti totali</span><input type="number" min={1} value={edit.posti} onChange={(e) => set({ posti: Math.round(Number(e.target.value)) })} /></label>
        <label className="field"><span>Prezzo a persona € (0 = libero)</span><input type="number" min={0} step="0.5" value={edit.prezzo} onChange={(e) => set({ prezzo: Number(e.target.value) })} /></label>
      </div>
      {esistente && edit.posti < edit.postiPrenotati && <div className="msg info">Attenzione: ci sono già {edit.postiPrenotati} posti occupati.</div>}
      <label className="field"><span>Descrizione</span><textarea value={edit.descrizione} onChange={(e) => set({ descrizione: e.target.value })} rows={4} maxLength={800} /></label>
      <label className="check"><input type="checkbox" checked={edit.pubblicato} onChange={(e) => set({ pubblicato: e.target.checked })} /><span>Visibile e prenotabile nell’app</span></label>
      {errore && <div className="msg err">{errore}</div>}
      <div className="row">
        <button className="btn" onClick={salva} disabled={busy}>{busy ? 'Salvataggio…' : 'Salva'}</button>
        <button className="btn ghost" onClick={onFine}>Annulla</button>
      </div>
    </div>
  );
}
