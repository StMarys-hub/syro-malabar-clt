/**
 * Blue Team Output Sanitization Utilities.
 * Ensures zero XSS / dangerous URI protocol injection from dynamic database rows.
 */

const ALLOWED_PROTOCOLS = new Set(['https:', 'mailto:', 'tel:']);

export function sanitizePlainText(input: unknown, maxLength = 4000): string {
  if (typeof input !== 'string') return '';
  // Strip ASCII control characters except standard newlines and tabs
  // eslint-disable-next-line no-control-regex
  const cleaned = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength)}…` : cleaned;
}

export function sanitizeActionUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
