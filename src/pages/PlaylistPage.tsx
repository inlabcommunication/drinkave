import { ExternalLink, ListMusic } from 'lucide-react';
import { Deco, Errore, Loading } from '../components/Ui';
import { backend } from '../lib/backend';
import { embed, nomeServizio, servizio } from '../lib/playlist';
import { useAsync } from '../lib/useAsync';

export default function PlaylistPage() {
  const { data, caricamento, errore, ricarica } = useAsync(async () => (await backend()).listPlaylist());

  return (
    <div className="wrap page">
      <header className="center">
        <div className="eyebrow">Colonna sonora del locale</div>
        <h1>Playlist</h1>
        <Deco />
        <p className="muted" style={{ maxWidth: '34ch', margin: '8px auto 0' }}>La musica che senti da noi, da ascoltare quando vuoi.</p>
      </header>

      {caricamento && <Loading />}
      {errore && <Errore testo="Non riusciamo a caricare le playlist." onRiprova={ricarica} />}
      {data?.length === 0 && <div className="empty">Le prime playlist arrivano presto.</div>}

      <div className="stack" style={{ marginTop: 20 }}>
        {data?.map((p) => {
          const lettore = embed(p.url);
          const s = servizio(p.url);
          return (
            <article key={p.id} className="card stack playlist">
              <div className="row">
                <ListMusic size={20} color="var(--gold)" />
                <h3 style={{ flex: 1 }}>{p.titolo}</h3>
                <span className="badge">{nomeServizio[s]}</span>
              </div>
              {p.descrizione && <p className="muted small" style={{ margin: 0 }}>{p.descrizione}</p>}
              {lettore ? (
                lettore.altezza ? (
                  <iframe
                    className="lettore"
                    src={lettore.src}
                    title={p.titolo}
                    height={lettore.altezza}
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  />
                ) : (
                  <div className="player">
                    <iframe src={lettore.src} title={p.titolo} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                  </div>
                )
              ) : null}
              <a className="btn ghost sm" style={{ alignSelf: 'flex-start' }} href={p.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} /> Apri in {nomeServizio[s] === 'Link' ? 'una nuova scheda' : nomeServizio[s]}
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
