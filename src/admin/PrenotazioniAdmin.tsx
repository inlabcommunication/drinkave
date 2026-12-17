import { Archive, CalendarDays, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Loading } from '../components/Ui';
import type { Backend } from '../lib/backend';
import type { Prenotazione } from '../lib/types';
import { useAggiorna } from '../lib/useAggiorna';
import { useAsync } from '../lib/useAsync';
import { esporta, FormManuale, RigaPrenotazione } from './prenotazioniComuni';

const inizioGiorno = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
};
const GIORNO = 86_400_000;

export default function PrenotazioniAdmin({ b }: { b: Backend }) {
  // filtro: tutte (da oggi in poi), da confermare, oppure un giorno preciso (anche passato)
  const [filtro, setFiltro] = useState<'tutte' | 'richiesta' | 'giorno'>('tutte');
  const [giorno, setGiorno] = useState('');
  const da = filtro === 'giorno' && giorno ? inizioGiorno(new Date(`${giorno}T00:00`)) : inizioGiorno();
  const a = filtro === 'giorno' && giorno ? da + GIORNO + 6 * 3600_000 : undefined; // fino alle 6 del giorno dopo (serate)
  const { data, caricamento, ricarica, aggiorna } = useAsync(() => b.listPrenotazioni(da, a), [da, a]);
  useAggiorna(aggiorna);
  const [busy, setBusy] = useState(false);

  const visibili = useMemo(() => (data ?? []).filter((p) => (filtro === 'richiesta' ? p.stato === 'richiesta' : true)), [data, filtro]);
  const perGiorno = useMemo(() => {
    const m = new Map<string, Prenotazione[]>();
    for (const p of visibili) {
      const k = new Date(p.data - 6 * 3600_000).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
      m.set(k, [...(m.get(k) ?? []), p]);
    }
    return [...m.entries()];
  }, [visibili]);
  const daConfermare = (data ?? []).filter((p) => p.stato === 'richiesta').length;
  const chiuse = visibili.filter((p) => p.stato === 'annullata' || p.stato === 'rifiutata');

  return (
    <div className="stack">
      <div className="row">
        <h2>Prenotazioni</h2>
        <span className="spacer" />
        <button className="btn ghost sm" onClick={() => esporta(visibili)} disabled={!visibili.length}><Download size={14} /> Excel</button>
      </div>

      <div className="filtri">
        <button aria-pressed={filtro === 'tutte'} onClick={() => setFiltro('tutte')}>Tutte</button>
        <button aria-pressed={filtro === 'richiesta'} onClick={() => setFiltro('richiesta')}>Da confermare{filtro !== 'giorno' && daConfermare ? ` (${daConfermare})` : ''}</button>
        <label className={`filtro-data${filtro === 'giorno' ? ' attivo' : ''}`}>
          <CalendarDays size={14} />
          <span>{filtro === 'giorno' && giorno ? new Date(`${giorno}T12:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Scegli data'}</span>
          <input
            type="date"
            value={giorno}
            aria-label="Scegli la data"
            onChange={(e) => {
              setGiorno(e.target.value);
              setFiltro(e.target.value ? 'giorno' : 'tutte');
            }}
          />
        </label>
      </div>

      <FormManuale b={b} onFatto={ricarica} />

      {chiuse.length > 0 && (
        <button
          className="btn ghost sm"
          style={{ alignSelf: 'flex-start' }}
          disabled={busy}
          onClick={async () => {
            if (!confirm(`Togliere dall'elenco ${chiuse.length} prenotazioni annullate o rifiutate? I clienti le vedranno ancora nel loro profilo.`)) return;
            setBusy(true);
            try {
              await b.archiviaPrenotazioni(chiuse.map((p) => p.id));
            } finally {
              setBusy(false);
              ricarica();
            }
          }}
        >
          <Archive size={14} /> Togli dall'elenco annullate e rifiutate ({chiuse.length})
        </button>
      )}

      {caricamento && <Loading />}
      {data && !visibili.length && (
        <div className="empty">{filtro === 'giorno' ? 'Nessuna prenotazione in questo giorno.' : filtro === 'richiesta' ? 'Nessuna prenotazione da confermare.' : 'Nessuna prenotazione da oggi in poi.'}</div>
      )}
      {perGiorno.map(([g, lista]) => (
        <div key={g} className="stack">
          <div className="eyebrow" style={{ marginTop: 10 }}>
            {g} · {lista.filter((p) => p.stato === 'confermata' || p.stato === 'richiesta').reduce((s, p) => s + p.persone, 0)} persone
          </div>
          {lista.map((p) => <RigaPrenotazione key={p.id} p={p} b={b} onCambio={ricarica} />)}
        </div>
      ))}
    </div>
  );
}
