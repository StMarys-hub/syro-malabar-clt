import { SOCIAL_LINKS } from '../data/parishContent';

/**
 * Builds a safe deep-link URL to open a specific Syro-Malabar Holy Qurbana
 * Scripture reading directly in the St. Mary's Ephphatha Catholic Bible app.
 */
export function buildEphphathaReadingUrl(
  reference: string,
  readingLabel?: string
): string {
  const base = SOCIAL_LINKS.ephphatha.replace(/\/+$/, '');
  const cleanRef = reference.replace(/[–—]/g, '-').trim();
  const params = new URLSearchParams();
  params.set('ref', cleanRef);
  if (readingLabel) {
    params.set('label', readingLabel.trim());
  }
  params.set('from', 'parish-web');
  return `${base}/?${params.toString()}`;
}
