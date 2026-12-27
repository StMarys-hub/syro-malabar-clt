import liturgy2026Raw from '../data/liturgy/2026.json';
import liturgy2027Raw from '../data/liturgy/2027.json';
import liturgy2028Raw from '../data/liturgy/2028.json';
import seasonsRaw from '../data/liturgy/seasons.json';
import type {
  LiturgicalDay,
  LiturgicalSeasonId,
  LiturgicalSeasonMeta,
  LiturgicalYearDataset,
} from '../types/parish';

export const LITURGICAL_SEASONS = seasonsRaw as LiturgicalSeasonMeta[];

const DATASETS: Record<number, LiturgicalYearDataset> = {
  2026: liturgy2026Raw as LiturgicalYearDataset,
  2027: liturgy2027Raw as LiturgicalYearDataset,
  2028: liturgy2028Raw as LiturgicalYearDataset,
};

export const ALL_LITURGICAL_DAYS: LiturgicalDay[] = [
  ...DATASETS[2026].days,
  ...DATASETS[2027].days,
  ...DATASETS[2028].days,
];

const DAY_MAP = new Map<string, LiturgicalDay>(
  ALL_LITURGICAL_DAYS.map((d) => [d.date, d])
);

const SEASON_MAP = new Map<LiturgicalSeasonId, LiturgicalSeasonMeta>(
  LITURGICAL_SEASONS.map((s) => [s.id, s])
);

export function getSeasonMeta(seasonId: LiturgicalSeasonId): LiturgicalSeasonMeta {
  return SEASON_MAP.get(seasonId) ?? LITURGICAL_SEASONS[0];
}

/**
 * Returns YYYY-MM-DD in Charlotte, NC local timezone (America/New_York).
 */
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

export function getLiturgicalDay(isoDate?: string): LiturgicalDay {
  const target = isoDate || getCharlotteDateIso();
  const exact = DAY_MAP.get(target);
  if (exact) return exact;

  // Graceful fallback to same month-day in 2026 if outside 2026–2027 window
  const monthDay = target.slice(5);
  return DAY_MAP.get(`2026-${monthDay}`) ?? ALL_LITURGICAL_DAYS[0];
}

export function getUpcomingMajorDays(fromIsoDate?: string, count = 6): LiturgicalDay[] {
  const start = fromIsoDate || getCharlotteDateIso();
  return ALL_LITURGICAL_DAYS.filter(
    (d) =>
      d.date >= start &&
      (d.rank === 'solemnity' || d.rank === 'feast' || d.feasts.length > 0)
  ).slice(0, count);
}
