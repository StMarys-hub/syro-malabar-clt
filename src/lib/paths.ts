/**
 * Resolves root-relative paths cleanly under both root `/` (stmarysyroclt.org)
 * and GitHub Pages subpath `/syro-malabar-clt`.
 */
export function withBase(path: string): string {
  if (!path) return import.meta.env.BASE_URL || '/';
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
    return path;
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (clean === '/') {
    return base ? `${base}/` : '/';
  }
  return `${base}${clean}`;
}
