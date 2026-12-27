import { SOCIAL_LINKS } from '../data/parishContent';
import { withBase } from './paths';

const DEFAULT_RETURN_URL = 'https://stmarys-hub.github.io/syro-malabar-clt/liturgy';

/**
 * Builds a safe deep-link URL to open a specific Syro-Malabar Holy Qurbana
 * Scripture reading directly in the St. Mary's Ephphatha Catholic Bible app,
 * including a verified returnTo URL back to the active parish website origin.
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

  let returnUrl = DEFAULT_RETURN_URL;
  if (typeof window !== 'undefined' && window.location?.origin) {
    returnUrl = `${window.location.origin}${withBase('/liturgy')}`;
  }
  params.set('returnTo', returnUrl);

  return `${base}/?${params.toString()}`;
}
