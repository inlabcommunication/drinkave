/** L'app scorre dentro un contenitore (non la finestra): così su iPhone le barre restano ferme. */
export const scroller = (): HTMLElement | null => document.getElementById('scroller');

export function scorriInCima(smooth = false) {
  const s = scroller();
  if (s) s.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  else window.scrollTo(0, 0);
}
