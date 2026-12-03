import { ArrowDown, ArrowUp, FileDown, Plus, Trash2 } from 'lucide-react';
import { cartaAffinita } from '../data/cartaAffinita';
import { useEffect, useState } from 'react';
import { Loading } from '../components/Ui';
import type { Backend } from '../lib/backend';
import type { Menu, MenuCategory, MenuItem } from '../lib/types';
import { useAsync } from '../lib/useAsync';
import { uid } from '../lib/util';

function sposta<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

export default function MenuAdmin({ b }: { b: Backend }) {
  const { data } = useAsync(() => b.getMenu());
  const [menu, setMenu] = useState<Menu | null>(null);
  const [modificato, setModificato] = useState(false);
  const [stato, setStato] = useState<{ ok: boolean; testo: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setMenu(structuredClone(data));
  }, [data]);

  // Avviso se si lascia la pagina con modifiche non salvate.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (modificato) e.preventDefault();
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [modificato]);

  if (!menu) return <Loading />;

  const aggiorna = (cats: MenuCategory[]) => {
    setMenu({ ...menu, categorie: cats });
    setModificato(true);
    setStato(null);
  };
  const setCat = (i: number, patch: Partial<MenuCategory>) =>
    aggiorna(menu.categorie.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  const setVoce = (ci: number, vi: number, patch: Partial<MenuItem>) =>
    setCat(ci, { voci: menu.categorie[ci].voci.map((v, k) => (k === vi ? { ...v, ...patch } : v)) });

  async function salva() {
    if (!menu) return;
    setBusy(true);
    try {
      const pulito: Menu = {
        titolo: menu.titolo?.trim() || '',
        sottotitolo: menu.sottotitolo?.trim() || '',
        edizione: menu.edizione?.trim() || '',
        introduzione: menu.introduzione?.trim() || '',
        chiusura: menu.chiusura?.trim() || '',
        categorie: menu.categorie
          .filter((c) => c.nome.trim())
          .map((c) => ({ ...c, nome: c.nome.trim(), voci: c.voci.filter((v) => v.nome.trim()) })),
      };
      await b.saveMenu(pulito);
      setMenu(pulito);
      setModificato(false);
      setStato({ ok: true, testo: 'Menu salvato: è già visibile nell’app.' });
    } catch {
      setStato({ ok: false, testo: 'Salvataggio non riuscito.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <h2>Menu</h2>
        <span className="spacer" />
        <button className="btn" onClick={salva} disabled={busy || !modificato}>
          {busy ? 'Salvataggio…' : modificato ? 'Salva modifiche' : 'Salvato'}
        </button>
      </div>
      {stato && <div className={`msg ${stato.ok ? 'ok' : 'err'}`}>{stato.testo}</div>}

      {menu.edizione !== cartaAffinita.edizione || menu.categorie[0]?.voci[0]?.nome !== cartaAffinita.categorie[0].voci[0].nome ? (
        <div className="card stack urgente">
          <strong>Menu definitivo “{cartaAffinita.titolo}” pronto da pubblicare</strong>
          <div className="muted small">
            {cartaAffinita.edizione} · {cartaAffinita.categorie.reduce((n, c) => n + c.voci.length, 0)} voci con prezzi e testi. Sostituisce il menu che vedono ora i clienti.
          </div>
          <button
            className="btn"
            disabled={busy}
            onClick={async () => {
              if (!confirm('Pubblicare il menu definitivo? Sostituisce subito quello attuale.')) return;
              setBusy(true);
              try {
                await b.saveMenu(structuredClone(cartaAffinita));
                setMenu(structuredClone(cartaAffinita));
                setModificato(false);
                setStato({ ok: true, testo: 'Menu definitivo pubblicato: i clienti lo vedono già.' });
              } catch {
                setStato({ ok: false, testo: 'Pubblicazione non riuscita. Riprova.' });
              } finally {
                setBusy(false);
              }
            }}
          >
            <FileDown size={16} /> {busy ? 'Pubblicazione…' : 'Pubblica il menu definitivo'}
          </button>
        </div>
      ) : (
        <div className="msg ok">✓ Il menu pubblicato è quello definitivo ({cartaAffinita.edizione}). Puoi modificarlo qui sotto.</div>
      )}

      <div className="card stack">
        <label className="field">
          <span>Titolo della carta (facoltativo)</span>
          <input value={menu.titolo ?? ''} onChange={(e) => { setMenu({ ...menu, titolo: e.target.value }); setModificato(true); }} placeholder="Es. Affinità clandestine" />
        </label>
        <label className="field">
          <span>Sottotitolo (facoltativo)</span>
          <input value={menu.sottotitolo ?? ''} onChange={(e) => { setMenu({ ...menu, sottotitolo: e.target.value }); setModificato(true); }} />
        </label>
        <label className="field">
          <span>Edizione (facoltativa)</span>
          <input value={menu.edizione ?? ''} onChange={(e) => { setMenu({ ...menu, edizione: e.target.value }); setModificato(true); }} placeholder="Es. Edizione invernale · Fascicolo n. 001" />
        </label>
        <label className="field">
          <span>Testo di benvenuto (facoltativo)</span>
          <textarea value={menu.introduzione ?? ''} rows={5} onChange={(e) => { setMenu({ ...menu, introduzione: e.target.value }); setModificato(true); }} placeholder="Es. la lettera “Agli Ospiti”" />
        </label>
        <label className="field">
          <span>Nota finale (facoltativa)</span>
          <textarea value={menu.chiusura ?? ''} rows={3} onChange={(e) => { setMenu({ ...menu, chiusura: e.target.value }); setModificato(true); }} placeholder="Es. informazioni su allergeni" />
        </label>
      </div>

      {menu.categorie.map((c, ci) => (
        <div key={c.id} className="card stack">
          <div className="row">
            <label className="field" style={{ flex: 1, minWidth: 180 }}>
              <span>Categoria</span>
              <input value={c.nome} onChange={(e) => setCat(ci, { nome: e.target.value })} placeholder="Es. Signature" />
            </label>
            <div className="row" style={{ alignSelf: 'flex-end' }}>
              <button className="icon-btn" title="Sposta su" onClick={() => aggiorna(sposta(menu.categorie, ci, -1))}><ArrowUp size={16} /></button>
              <button className="icon-btn" title="Sposta giù" onClick={() => aggiorna(sposta(menu.categorie, ci, 1))}><ArrowDown size={16} /></button>
              <button
                className="icon-btn"
                title="Elimina categoria"
                onClick={() => confirm(`Eliminare la categoria “${c.nome}” e tutte le sue voci?`) && aggiorna(menu.categorie.filter((_, k) => k !== ci))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          <label className="field">
            <span>Sottotitolo (facoltativo)</span>
            <input value={c.nota ?? ''} onChange={(e) => setCat(ci, { nota: e.target.value })} />
          </label>
          <div className="grid2">
            <label className="field">
              <span>Prezzo della sezione (facoltativo)</span>
              <input value={c.prezzo ?? ''} onChange={(e) => setCat(ci, { prezzo: e.target.value })} placeholder="Es. € 18 a persona" />
            </label>
            <label className="field">
              <span>Frase finale (facoltativa)</span>
              <input value={c.chiusura ?? ''} onChange={(e) => setCat(ci, { chiusura: e.target.value })} placeholder="Es. La recidiva è ammessa." />
            </label>
          </div>
          <label className="field">
            <span>Descrizione della sezione (facoltativa)</span>
            <input value={c.descrizione ?? ''} onChange={(e) => setCat(ci, { descrizione: e.target.value })} />
          </label>

          {c.voci.map((v, vi) => (
            <div key={v.id} className="editor-item stack">
              <div className="editor-grid">
                <label className="field">
                  <span>Nome</span>
                  <input value={v.nome} onChange={(e) => setVoce(ci, vi, { nome: e.target.value })} />
                </label>
                <label className="field">
                  <span>Prezzo €</span>
                  <input value={v.prezzo} inputMode="decimal" onChange={(e) => setVoce(ci, vi, { prezzo: e.target.value })} />
                </label>
              </div>
              <label className="field">
                <span>Descrizione / ingredienti</span>
                <input value={v.descrizione} onChange={(e) => setVoce(ci, vi, { descrizione: e.target.value })} />
              </label>
              <div className="row">
                <label className="field" style={{ flex: 1, minWidth: 140 }}>
                  <span>Stile (facoltativo, es. Sour)</span>
                  <input value={v.tag ?? ''} onChange={(e) => setVoce(ci, vi, { tag: e.target.value })} placeholder="Es. Sour, Analcolico" />
                </label>
                <label className="field" style={{ flex: 1, minWidth: 140 }}>
                  <span>Sottogruppo (facoltativo)</span>
                  <input value={v.gruppo ?? ''} onChange={(e) => setVoce(ci, vi, { gruppo: e.target.value })} placeholder="Es. Intingoli proibiti" />
                </label>
                <div className="row" style={{ alignSelf: 'flex-end' }}>
                  <button className="icon-btn" title="Sposta su" onClick={() => setCat(ci, { voci: sposta(c.voci, vi, -1) })}><ArrowUp size={16} /></button>
                  <button className="icon-btn" title="Sposta giù" onClick={() => setCat(ci, { voci: sposta(c.voci, vi, 1) })}><ArrowDown size={16} /></button>
                  <button className="icon-btn" title="Elimina voce" onClick={() => setCat(ci, { voci: c.voci.filter((_, k) => k !== vi) })}><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          <button
            className="btn ghost sm"
            onClick={() => setCat(ci, { voci: [...c.voci, { id: uid(), nome: '', descrizione: '', prezzo: '' }] })}
          >
            <Plus size={14} /> Aggiungi voce
          </button>
        </div>
      ))}

      <button className="btn ghost" onClick={() => aggiorna([...menu.categorie, { id: uid(), nome: '', voci: [] }])}>
        <Plus size={16} /> Aggiungi categoria
      </button>
    </div>
  );
}
