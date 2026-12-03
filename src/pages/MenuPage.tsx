import { Deco, Errore, Loading } from '../components/Ui';
import { backend } from '../lib/backend';
import { useAsync } from '../lib/useAsync';

export default function MenuPage() {
  const { data, errore, caricamento, ricarica } = useAsync(async () => (await backend()).getMenu());

  return (
    <div className="wrap page">
      <header className="center">
        <div className="eyebrow">La carta</div>
        <h1>{data?.titolo || 'Menu'}</h1>
        <Deco />
        {data?.sottotitolo && <p className="tagline" style={{ marginTop: 8 }}>{data.sottotitolo}</p>}
        {data?.edizione && <div className="eyebrow" style={{ marginTop: 10, letterSpacing: '.12em', fontSize: '.64rem' }}>{data.edizione}</div>}
      </header>

      {data?.introduzione && (
        <details className="card agli-ospiti" style={{ marginTop: 18 }}>
          <summary>Agli Ospiti</summary>
          <p>{data.introduzione}</p>
        </details>
      )}

      {caricamento && <Loading />}
      {errore && <Errore testo="Non riusciamo a caricare il menu." onRiprova={ricarica} />}

      {data && data.categorie.length === 0 && <div className="empty">Il menu sarà disponibile a breve.</div>}

      {data && data.categorie.length > 1 && (
        <nav className="cat-nav" aria-label="Categorie" style={{ marginTop: 18 }}>
          {data.categorie.map((c) => (
            <a
              key={c.id}
              href={`#/menu`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('cat-' + c.id)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {c.nome}
            </a>
          ))}
        </nav>
      )}

      {data?.categorie.map((c) => (
        <section key={c.id} id={'cat-' + c.id} className="menu-cat">
          <h2>{c.nome}</h2>
          {c.nota && <p className="nota">{c.nota}</p>}
          {c.prezzo && <p className="prezzo-sezione">{c.prezzo}</p>}
          {c.descrizione && <p className="nota" style={{ fontSize: '1rem' }}>{c.descrizione}</p>}
          {c.voci.length > 0 && (
          <div className="card" style={{ marginTop: 14, paddingTop: 4, paddingBottom: 4 }}>
            {c.voci.map((v, i) => (
              <div key={v.id}>
              {v.gruppo && v.gruppo !== c.voci[i - 1]?.gruppo && <h4 className="gruppo">{v.gruppo}</h4>}
              <article className="voce">
                <div className="voce-head">
                  <h3>{v.nome}</h3>
                  <span className="dots" />
                  {v.prezzo && <span className="prezzo">€ {v.prezzo}</span>}
                </div>
                {(v.tag || v.descrizione) && (
                  <p>
                    {v.tag && <em className="stile">{v.tag}</em>}
                    {v.tag && v.descrizione && ' – '}
                    {v.descrizione}
                  </p>
                )}
              </article>
              </div>
            ))}
          </div>
          )}
          {c.chiusura && <p className="chiusura-sezione">{c.chiusura}</p>}
        </section>
      ))}

      {data?.chiusura && <div className="chiusura-menu">{data.chiusura}</div>}
    </div>
  );
}
