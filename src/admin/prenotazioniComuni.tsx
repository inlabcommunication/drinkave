import { Archive, Check, Plus, UserCheck, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { etichettaStato, GiornoBox } from '../components/MiePrenotazioni';
import { ErroreUtente, type Backend } from '../lib/backend';
import type { Cliente, Evento, Prenotazione } from '../lib/types';
import { normalizzaTelefono, telefonoValido } from '../lib/util';

export async function esporta(lista: Prenotazione[], nomeFile = 'prenotazioni') {
  const { default: writeXlsxFile } = await import('write-excel-file');
  const h = ['Data e ora', 'Tipo', 'Evento', 'Nome', 'Telefono', 'Persone', 'Stato', 'Inserita', 'Note'].map((value) => ({ value, fontWeight: 'bold' as const }));
  const righe = lista.map((p) => [
    { type: Date, value: new Date(p.data), format: 'dd/mm/yyyy hh:mm' },
    { type: String, value: p.tipo === 'evento' ? 'Evento' : 'Tavolo' },
    { type: String, value: p.eventoTitolo },
    { type: String, value: p.nome },
    { type: String, value: p.telefono },
    { type: Number, value: p.persone },
    { type: String, value: etichettaStato[p.stato][0] },
    { type: String, value: p.manuale ? 'A mano' : 'Dall’app' },
    { type: String, value: p.note },
  ]);
  await writeXlsxFile([h, ...righe], {
    columns: [{ width: 18 }, { width: 10 }, { width: 24 }, { width: 22 }, { width: 16 }, { width: 9 }, { width: 20 }, { width: 10 }, { width: 40 }],
    sheet: 'Prenotazioni',
    fileName: `drinkave-${nomeFile}-${new Date().toISOString().slice(0, 10)}.xlsx`,
    stickyRowsCount: 1,
  });
}

/** Scheda di una prenotazione con le azioni del gestore. */
export function RigaPrenotazione({
  p,
  b,
  onCambio,
  mostraEvento = true,
}: {
  p: Prenotazione;
  b: Backend;
  onCambio: () => void;
  mostraEvento?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [label, cls] = etichettaStato[p.stato];
  const fai = async (azione: () => Promise<void>) => {
    setBusy(true);
    try {
      await azione();
    } finally {
      setBusy(false);
      onCambio();
    }
  };
  return (
    <div className="card pren">
      <GiornoBox ms={p.data} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="row" style={{ gap: 8 }}>
          <strong>{p.nome}</strong>
          <span className={`badge ${cls}`}>{label}</span>
          {p.manuale && <span className="badge">a mano</span>}
        </div>
        <div className="small">
          {mostraEvento && (p.tipo === 'evento' ? `Evento: ${p.eventoTitolo} · ` : 'Tavolo · ')}
          {p.persone} {p.persone === 1 ? 'persona' : 'persone'} · <a href={`tel:${p.telefono}`}>{p.telefono}</a>
        </div>
        {p.note && <div className="muted small">“{p.note}”</div>}
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {p.stato === 'richiesta' && (
            <>
              <button className="btn sm" disabled={busy} onClick={() => fai(() => b.setStatoPrenotazione(p, 'confermata'))}><Check size={14} /> Conferma</button>
              <button className="btn ghost sm" disabled={busy} onClick={() => fai(() => b.setStatoPrenotazione(p, 'rifiutata'))}><X size={14} /> Rifiuta</button>
            </>
          )}
          {p.stato === 'confermata' && (
            <button className="btn ghost sm" disabled={busy} onClick={() => confirm('Annullare questa prenotazione?') && fai(() => b.setStatoPrenotazione(p, 'annullata'))}>
              <X size={14} /> Annulla
            </button>
          )}
          {(p.stato === 'annullata' || p.stato === 'rifiutata') && (
            <button
              className="btn ghost sm"
              disabled={busy}
              onClick={() => confirm("Togliere questa prenotazione dall'elenco? Il cliente la vedrà ancora nel suo profilo.") && fai(() => b.archiviaPrenotazioni([p.id]))}
            >
              <Archive size={14} /> Archivia
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const oggiIso = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

/** Modulo per la prenotazione inserita a mano. Per un evento non chiede data e ora (sono quelle dell'evento). */
export function FormManuale({ b, evento, onFatto }: { b: Backend; evento?: Evento; onFatto: () => void }) {
  const [aperto, setAperto] = useState(false);
  const [f, setF] = useState({ nome: '', telefono: '', giorno: oggiIso(), ora: '21:00', persone: '', note: '' });
  const [errore, setErrore] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [clienti, setClienti] = useState<Cliente[]>([]);
  const [scelto, setScelto] = useState<Cliente | null>(null);
  const [campoAttivo, setCampoAttivo] = useState<'nome' | 'telefono' | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (k === 'nome' || k === 'telefono') setScelto(null); // modificato a mano: non è più il cliente scelto
  };

  // clienti registrati, per i suggerimenti
  useEffect(() => {
    if (aperto && !clienti.length) b.listClienti().then(setClienti).catch(() => undefined);
  }, [aperto, b, clienti.length]);

  const suggerimenti = useMemo(() => {
    if (scelto || !campoAttivo) return [];
    const q = (campoAttivo === 'nome' ? f.nome : f.telefono).trim().toLowerCase();
    if (q.length < 2) return [];
    const cifre = q.replace(/\D/g, '');
    return clienti
      .filter((c) =>
        campoAttivo === 'telefono'
          ? cifre.length >= 3 && c.telefono.replace(/\D/g, '').includes(cifre)
          : `${c.nome} ${c.cognome}`.toLowerCase().includes(q) || `${c.cognome} ${c.nome}`.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [clienti, f.nome, f.telefono, campoAttivo, scelto]);

  const scegli = (c: Cliente) => {
    setF((x) => ({ ...x, nome: `${c.nome} ${c.cognome}`.trim(), telefono: c.telefono }));
    setScelto(c);
    setCampoAttivo(null);
  };

  async function invia(e: FormEvent) {
    e.preventDefault();
    setErrore(null);
    if (!f.nome.trim()) return setErrore('Il nome è obbligatorio.');
    if (!telefonoValido(f.telefono)) return setErrore('Inserisci un numero di telefono valido.');
    if (!evento && (!f.giorno || !f.ora)) return setErrore('Data e ora sono obbligatorie.');
    const persone = f.persone ? Math.max(1, Math.round(Number(f.persone))) : evento ? 1 : 2;
    if (evento && evento.postiPrenotati + persone > evento.posti &&
      !confirm(`Così superi i posti dell'evento (${evento.postiPrenotati + persone}/${evento.posti}). Aggiungere lo stesso?`)) return;
    setBusy(true);
    try {
      await b.aggiungiPrenotazioneManuale({
        nome: f.nome.trim(),
        telefono: normalizzaTelefono(f.telefono),
        persone,
        note: f.note.trim(),
        ...(scelto ? { clienteId: scelto.id } : {}),
        ...(evento ? { eventoId: evento.id } : { data: new Date(`${f.giorno}T${f.ora}`).getTime() }),
      });
      setF((x) => ({ ...x, nome: '', telefono: '', persone: '', note: '' }));
      setScelto(null);
      setAperto(false);
      onFatto();
    } catch (err) {
      setErrore(err instanceof ErroreUtente ? err.message : 'Salvataggio non riuscito.');
    } finally {
      setBusy(false);
    }
  }

  if (!aperto) {
    return (
      <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => setAperto(true)}>
        <Plus size={16} /> Aggiungi prenotazione
      </button>
    );
  }
  return (
    <form className="card stack" onSubmit={invia} noValidate>
      <h3>Nuova prenotazione{evento ? ` · ${evento.titolo}` : ''}</h3>
      <div className="grid2">
        <label className="field"><span>Nome *</span><input value={f.nome} onChange={set('nome')} onFocus={() => setCampoAttivo('nome')} maxLength={130} autoFocus autoComplete="off" /></label>
        <label className="field"><span>Telefono *</span><input value={f.telefono} onChange={set('telefono')} onFocus={() => setCampoAttivo('telefono')} type="tel" inputMode="tel" autoComplete="off" /></label>
      </div>
      {suggerimenti.length > 0 && (
        <div className="suggerimenti" role="listbox" aria-label="Clienti registrati">
          <div className="muted small">Clienti registrati:</div>
          {suggerimenti.map((c) => (
            <button type="button" role="option" aria-selected={false} key={c.id} onClick={() => scegli(c)}>
              <UserCheck size={14} />
              <strong>{c.nome} {c.cognome}</strong>
              <span className="muted">{c.telefono}</span>
            </button>
          ))}
        </div>
      )}
      {scelto && (
        <div className="msg ok small">✓ Cliente registrato: la prenotazione comparirà nel suo profilo e riceverà le notifiche.</div>
      )}
      {!evento && (
        <div className="grid2">
          <label className="field"><span>Data *</span><input type="date" value={f.giorno} onChange={set('giorno')} /></label>
          <label className="field"><span>Ora *</span><input type="time" value={f.ora} onChange={set('ora')} /></label>
        </div>
      )}
      <div className="grid2">
        <label className="field"><span>Persone</span><input type="number" min={1} value={f.persone} onChange={set('persone')} placeholder={evento ? '1' : '2'} /></label>
        <label className="field"><span>Note</span><input value={f.note} onChange={set('note')} maxLength={300} /></label>
      </div>
      <p className="muted small" style={{ margin: 0 }}>Obbligatori: nome, telefono{evento ? '' : ', data e ora'}. La prenotazione viene salvata già confermata.</p>
      {errore && <div className="msg err">{errore}</div>}
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? 'Salvataggio…' : 'Salva prenotazione'}</button>
        <button type="button" className="btn ghost" onClick={() => setAperto(false)}>Annulla</button>
      </div>
    </form>
  );
}
