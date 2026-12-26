import seasonsRaw from '../data/liturgy/seasons.json';
import type { LiturgicalSeasonId, LiturgicalSeasonMeta } from '../types/parish';

export const LITURGICAL_SEASONS = seasonsRaw as LiturgicalSeasonMeta[];

const SEASON_MAP = new Map<LiturgicalSeasonId, LiturgicalSeasonMeta>(
  LITURGICAL_SEASONS.map((s) => [s.id, s])
);

export function getSeasonMeta(seasonId: LiturgicalSeasonId): LiturgicalSeasonMeta {
  return SEASON_MAP.get(seasonId) ?? LITURGICAL_SEASONS[0];
}

export function getCharlotteDateIso(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC ISO slice
  }
  return now.toISOString().slice(0, 10);
}
