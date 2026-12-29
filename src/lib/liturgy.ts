import seasonsRaw from '../data/liturgy/seasons.json';
import type {
  LiturgicalDay,
  LiturgicalSeasonId,
  LiturgicalSeasonMeta,
  LiturgicalYearDataset,
} from '../types/parish';

// Dynamic build-time discovery so annual sync years (2029+) work automatically with zero code edits.
// IMPORTANT: Import this file ONLY in server/build `.astro` files — browser islands use `liturgyClient.ts`.
const YEAR_MODULES = import.meta.glob('../data/liturgy/[0-9][0-9][0-9][0-9].json', {
  eager: true,
}) as Record<string, { default?: LiturgicalYearDataset } & LiturgicalYearDataset>;

export const LITURGICAL_SEASONS = seasonsRaw as LiturgicalSeasonMeta[];

const DATASETS: Record<number, LiturgicalYearDataset> = {};
for (const mod of Object.values(YEAR_MODULES)) {
  const ds = (mod.default ?? mod) as LiturgicalYearDataset;
  if (ds?.year && Array.isArray(ds.days)) {
    DATASETS[ds.year] = ds;
  }
}

export const AVAILABLE_LITURGY_YEARS: number[] = Object.keys(DATASETS)
  .map(Number)
  .sort((a, b) => a - b);

export const ALL_LITURGICAL_DAYS: LiturgicalDay[] = AVAILABLE_LITURGY_YEARS.flatMap(
  (yr) => DATASETS[yr].days
);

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

  const fallbackYear = AVAILABLE_LITURGY_YEARS[0] ?? 2026;
  const monthDay = target.slice(5);
  return DAY_MAP.get(`${fallbackYear}-${monthDay}`) ?? ALL_LITURGICAL_DAYS[0];
}

export function getMonthDays(monthKey: string): LiturgicalDay[] {
  return ALL_LITURGICAL_DAYS.filter((d) => d.date.startsWith(monthKey));
}

export function getUpcomingMajorDays(fromIsoDate?: string, count = 6): LiturgicalDay[] {
  const start = fromIsoDate || getCharlotteDateIso();
  return ALL_LITURGICAL_DAYS.filter(
    (d) =>
      d.date >= start &&
      (d.rank === 'solemnity' || d.rank === 'feast' || d.feasts.length > 0)
  ).slice(0, count);
}
