import { getCharlotteDateIso } from './liturgySeasons';
import { sanitizePlainText } from './sanitize';

export interface ParsedParishNotice {
  badge: string;
  message: string;
  expiresOn?: string;
  href?: string;
  linkLabel?: string;
}

/**
 * Parses `public/parish-notice.txt`.
 *
 * Supported formats (lines starting with `#` are ignored):
 *   1. Plain one-liner:
 *        Christmas Eve Qurbana @7.30PM. Christmas Day Qurbana @9.00AM
 *   2. Auto-expiring one-liner (hides automatically after YYYY-MM-DD in Charlotte):
 *        2027-01-02 | New Year's Eve Qurbana @10:30PM • New Year's Day Qurbana @9:30AM
 *   3. Empty / all commented out:
 *        Returns `null` so the banner collapses completely.
 */
export function parseParishNoticeText(
  rawText: string | null | undefined,
  todayIso: string = getCharlotteDateIso()
): ParsedParishNotice | null {
  if (!rawText) return null;

  const activeLines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (activeLines.length === 0) {
    return null;
  }

  let working = sanitizePlainText(activeLines[0], 320);
  if (!working) return null;

  let expiresOn: string | undefined;
  const expiryMatch = working.match(/^(\d{4}-\d{2}-\d{2})\s*\|\s*(.+)$/);
  if (expiryMatch) {
    expiresOn = expiryMatch[1];
    working = expiryMatch[2].trim();
    if (todayIso > expiresOn) {
      return null;
    }
  }

  let badge = 'PARISH NOTICE';
  const badgeMatch = working.match(/^\[([A-Za-z0-9 &/-]{2,24})\]\s*(.+)$/);
  if (badgeMatch) {
    badge = badgeMatch[1].trim().toUpperCase();
    working = badgeMatch[2].trim();
  }

  if (!working) return null;

  return {
    badge,
    message: working,
    expiresOn,
  };
}
