/** Riconosce il servizio dal link e prepara il lettore incorporato (si ascolta dentro l'app). */
export type Servizio = 'spotify' | 'apple' | 'youtube' | 'altro';

export function servizio(url: string): Servizio {
  const u = url.toLowerCase();
  if (u.includes('spotify.com')) return 'spotify';
  if (u.includes('music.apple.com')) return 'apple';
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  return 'altro';
}

export const nomeServizio: Record<Servizio, string> = {
  spotify: 'Spotify',
  apple: 'Apple Music',
  youtube: 'YouTube',
  altro: 'Link',
};

/** Indirizzo del lettore incorporato, oppure null se il link non si può incorporare. */
export function embed(url: string): { src: string; altezza: number } | null {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'open.spotify.com') {
      const m = u.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/);
      if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0`, altezza: m[1] === 'track' ? 152 : 420 };
    }
    if (host === 'music.apple.com') {
      return { src: `https://embed.music.apple.com${u.pathname}${u.search}`, altezza: u.pathname.includes('/song/') ? 175 : 450 };
    }
    if (host.endsWith('youtube.com')) {
      const list = u.searchParams.get('list');
      if (list) return { src: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`, altezza: 0 };
    }
  } catch {
    /* link non valido */
  }
  return null;
}

export const linkValido = (url: string) => /^https:\/\/\S+\.\S+/.test(url.trim());
