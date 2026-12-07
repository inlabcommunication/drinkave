import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Loading } from '../components/Ui';
import type { Backend } from '../lib/backend';
import { embed, linkValido, nomeServizio, servizio } from '../lib/playlist';
import type { Playlist } from '../lib/types';
import { useAsync } from '../lib/useAsync';
import { formatDataOra, uid } from '../lib/util';

const toLocal = (ms: number) => new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function PlaylistAdmin({ b }: { b: Backend }) {
  const { data } = useAsync(() => b.listPlaylist(true));
  const [lista, setLista] = useState<Playlist[] | null>(null);
  const [modificato, setModificato] = useState(false);
  const [stato, setStato] = useState<{ ok: boolean; testo: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setLista(structuredClone(data));
  }, [data]);

  if (!lista) return <Loading />;

  const aggiorna = (l: Playlist[]) => {
    setLista(l);
    setModificato(true);
    setStato(null);
  };
  const set = (i: number, p: Partial<Playlist>) => aggiorna(lista.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const sposta = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const c = [...lista];
    [c[i], c[j]] = [c[j], c[i]];
    aggiorna(c);
  };

  async function salva() {
    if (!lista) return;
    const pulita = lista.filter((p) => p.titolo.trim() || p.url.trim());
    const sbagliata = pulita.find((p) => !p.titolo.trim() || !linkValido(p.url));
    if (sbagliata) return setStato({ ok: false, testo: 'Ogni playlist deve avere un titolo e un link che inizia con https://' });
    setBusy(true);
    try {
      await b.savePlaylist(pulita.map((p) => ({ ...p, titolo: p.titolo.trim(), url: p.url.trim() })));
      setLista(pulita);
      setModificato(false);
      setStato({ ok: true, testo: 'Playlist salvate: sono già visibili nell’app.' });
    } catch {
      setStato({ ok: false, testo: 'Salvataggio non riuscito.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ maxWidth: 680 }}>
      <div className="row">
        <h2>Playlist</h2>
        <span className="spacer" />
        <button className="btn" onClick={salva} disabled={busy || !modificato}>
          {busy ? 'Salvataggio…' : modificato ? 'Salva modifiche' : 'Salvato'}
        </button>
      </div>
      <p className="muted small">
        Incolla il link di una playlist di <strong>Spotify</strong>, <strong>Apple Music</strong> o <strong>YouTube</strong>: nell’app si ascolta direttamente.
        Su Spotify: apri la playlist → ⋯ → Condividi → Copia link. Puoi anche programmarne l’uscita: comparirà da sola all’ora scelta e, se vuoi,
        partirà una notifica a tutti (entro una decina di minuti).
      </p>
      {stato && <div className={`msg ${stato.ok ? 'ok' : 'err'}`}>{stato.testo}</div>}
      {lista.length === 0 && <div className="empty">Nessuna playlist. Aggiungine una.</div>}

      {lista.map((p, i) => {
        const s = p.url ? servizio(p.url) : null;
        const ok = p.url && linkValido(p.url);
        return (
          <div key={p.id} className="card stack">
            <label className="field">
              <span>Titolo *</span>
              <input value={p.titolo} onChange={(e) => set(i, { titolo: e.target.value })} maxLength={80} placeholder="Es. Notte da speakeasy" />
            </label>
            <label className="field">
              <span>Link *</span>
              <input value={p.url} onChange={(e) => set(i, { url: e.target.value })} inputMode="url" placeholder="https://open.spotify.com/playlist/…" />
            </label>
            {p.url && (
              <div className={`msg ${ok ? 'info' : 'err'}`}>
                {!ok ? 'Il link deve iniziare con https://' : embed(p.url) ? `✓ ${nomeServizio[s!]}: si ascolterà dentro l’app.` : 'Link valido: nell’app comparirà come pulsante “Apri”.'}
              </div>
            )}
            <label className="field">
              <span>Descrizione (facoltativa)</span>
              <input value={p.descrizione} onChange={(e) => set(i, { descrizione: e.target.value })} maxLength={200} />
            </label>
            <label className="field">
              <span>Uscita programmata (facoltativa)</span>
              <input
                type="datetime-local"
                value={p.uscita ? toLocal(p.uscita) : ''}
                onChange={(e) => set(i, { uscita: e.target.value ? new Date(e.target.value).getTime() : undefined })}
              />
            </label>
            <label className="check">
              <input type="checkbox" checked={!!p.notifica} disabled={p.notificata} onChange={(e) => set(i, { notifica: e.target.checked })} />
              <span>{p.notificata ? 'Notifica già inviata ✓' : 'Invia una notifica a tutti quando esce'}</span>
            </label>
            <div className="row" style={{ gap: 6 }}>
              {!p.pubblicata ? (
                <span className="badge">Nascosta</span>
              ) : p.uscita && p.uscita > Date.now() ? (
                <span className="badge warn">Programmata: esce {formatDataOra(p.uscita)}</span>
              ) : (
                <span className="badge on">Visibile ai clienti</span>
              )}
              {p.notifica && !p.notificata && <span className="badge">🔔 notifica {p.uscita && p.uscita > Date.now() ? 'all’uscita' : 'al salvataggio'}</span>}
            </div>
            <div className="row">
              <label className="check" style={{ flex: 1 }}>
                <input type="checkbox" checked={p.pubblicata} onChange={(e) => set(i, { pubblicata: e.target.checked })} />
                <span>Visibile nell’app</span>
              </label>
              <button className="icon-btn" title="Sposta su" onClick={() => sposta(i, -1)}><ArrowUp size={16} /></button>
              <button className="icon-btn" title="Sposta giù" onClick={() => sposta(i, 1)}><ArrowDown size={16} /></button>
              <button className="icon-btn" title="Elimina" onClick={() => confirm(`Eliminare “${p.titolo || 'questa playlist'}”?`) && aggiorna(lista.filter((_, k) => k !== i))}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        );
      })}

      <button className="btn ghost" onClick={() => aggiorna([...lista, { id: uid(), titolo: '', descrizione: '', url: '', pubblicata: true }])}>
        <Plus size={16} /> Aggiungi playlist
      </button>
    </div>
  );
}
