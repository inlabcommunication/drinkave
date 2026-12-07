import { BookOpen, CalendarDays, Home as HomeIcon, LayoutDashboard, UserRound, Wine } from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import { backend } from './lib/backend';
import { Aggiornamento } from './components/Aggiornamento';
import { Credits } from './components/Credits';
import { Loading } from './components/Ui';
import { DEMO } from './lib/config';
import { useRoute } from './lib/router';
import Home from './pages/Home';
import MenuPage from './pages/MenuPage';
import NewsPage from './pages/News';
import AreaPage from './pages/Area';
import BottigliePage from './pages/Bottiglie';
import PrenotaPage from './pages/Prenota';
import PodcastPage from './pages/Podcast';
import PlaylistPage from './pages/PlaylistPage';
import { useAdmin, useCiSonoBottiglie, useCliente } from './lib/useCliente';
import Privacy from './pages/Privacy';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const tabs = [
  { id: '', label: 'Home', icon: HomeIcon },
  { id: 'menu', label: 'Menu', icon: BookOpen },
  { id: 'prenota', label: 'Prenota', icon: CalendarDays },
  { id: 'bottiglie', label: 'Bottiglie', icon: Wine },
  { id: 'area', label: 'Profilo', icon: UserRound, key: true },
];

export default function App() {
  const [sezione = '', sub] = useRoute();
  const admin = sezione === 'gestione';
  const cliente = useCliente();
  const gestore = useAdmin();
  const ciSonoBottiglie = useCiSonoBottiglie();
  const voci = tabs.filter((t) => t.id !== 'bottiglie' || ciSonoBottiglie || sezione === 'bottiglie');
  const chi = cliente?.uid ?? gestore?.email ?? null;

  // Uscite programmate: chi apre l'app fa partire le notifiche già scadute (oltre al controllo automatico ogni 10 minuti).
  useEffect(() => {
    if (DEMO) return;
    try {
      const ultimo = Number(localStorage.getItem('drinkave.uscite') || 0);
      if (Date.now() - ultimo < 5 * 60_000) return;
      localStorage.setItem('drinkave.uscite', String(Date.now()));
    } catch {
      /* */
    }
    backend().then((b) => b.controllaUscite()).catch(() => undefined);
  }, []);

  // Chi ha già permesso le notifiche viene ricollegato in automatico al proprio account a ogni apertura:
  // così gli avvisi mirati (conferma tavolo, nuove richieste) arrivano sempre al telefono giusto.
  useEffect(() => {
    if (DEMO || !chi || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    backend()
      .then((b) => b.attivaNotifiche())
      .catch(() => undefined);
  }, [chi]);
  const attiva = sezione === 'parola' ? 'area' : sezione;

  let pagina;
  switch (sezione) {
    case 'menu': pagina = <MenuPage />; break;
    case 'parola':
    case 'area': pagina = <AreaPage />; break;
    case 'bottiglie': pagina = <BottigliePage id={sub} />; break;
    case 'prenota': pagina = <PrenotaPage sezione={sub} />; break;
    case 'news': pagina = <NewsPage id={sub} />; break;
    case 'playlist': pagina = <PlaylistPage />; break;
    case 'podcast': pagina = <PodcastPage />; break;
    case 'privacy': pagina = <Privacy />; break;
    case 'gestione': pagina = <AdminApp sezione={sub ?? ''} />; break;
    default: pagina = <Home />;
  }

  return (
    <div className="shell">
      {DEMO && <div className="demo-banner">Modalità demo · i dati restano solo in questo browser</div>}
      <Aggiornamento />
      <header className="topbar">
        <div className="wrap">
          <a className="brand" href="#/" aria-label="Drinkave, home"><img className="brand-logo" src="/logo-drinkave.webp" alt="Drinkave · Bere culturale" width="88" height="34" /></a>
          {!admin && (
            gestore && !cliente ? (
              <a className="area-btn" href="#/gestione" aria-label="Apri la gestione">
                <LayoutDashboard size={16} /> Gestione
              </a>
            ) : (
              <a className="area-btn" href="#/area" aria-label={cliente ? `La tua area, ${cliente.nome}` : 'Accedi o registrati'}>
                <UserRound size={16} /> {cliente ? cliente.nome : 'Accedi'}
              </a>
            )
          )}
        </div>
      </header>

      <div className="scroller" id="scroller">
        <main>
          <Suspense fallback={<div className="wrap page"><Loading /></div>}>{pagina}</Suspense>
        </main>
        <footer className={`wrap piede${admin ? ' piede-admin' : ''}`}>
          <Credits />
        </footer>
      </div>

      {!admin && (
        <nav className="bottomnav" aria-label="Navigazione principale">
          <ul style={{ gridTemplateColumns: `repeat(${voci.length}, 1fr)` }}>
            {voci.map((t) => (
              <li key={t.id}>
                <a href={`#/${t.id}`} className={t.key ? 'key' : undefined} aria-current={attiva === t.id ? 'page' : undefined}>
                  <t.icon size={21} strokeWidth={attiva === t.id ? 2.2 : 1.6} />
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
