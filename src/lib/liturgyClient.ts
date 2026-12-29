import type { LiturgicalDay, LiturgicalYearDataset } from '../types/parish';

const yearCache = new Map<number, LiturgicalYearDataset>();
const inFlight = new Map<number, Promise<LiturgicalYearDataset | null>>();

export function seedLiturgyYearCache(dataset: LiturgicalYearDataset): void {
  if (dataset?.year && Array.isArray(dataset.days)) {
    yearCache.set(dataset.year, dataset);
  }
}

export function getCachedLiturgyYear(year: number): LiturgicalYearDataset | null {
  return yearCache.get(year) ?? null;
}

/**
 * Dynamically fetches a single calendar year's verified Syro-Malabar Panchangam JSON
 * from `/data/liturgy/<year>.json` so the client JS bundle stays under 80 KB instead
 * of eagerly bundling 2+ MB of multi-year JSON.
 */
export async function fetchLiturgyYear(
  year: number,
  liturgyDataBaseUrl: string
): Promise<LiturgicalYearDataset | null> {
  const existing = yearCache.get(year);
  if (existing) return existing;

  const pending = inFlight.get(year);
  if (pending) return pending;

  const base = liturgyDataBaseUrl.replace(/\/+$/, '');
  const promise = (async () => {
    try {
      const res = await fetch(`${base}/${year}.json`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as LiturgicalYearDataset;
      if (data?.year && Array.isArray(data.days)) {
        yearCache.set(year, data);
        return data;
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlight.delete(year);
    }
  })();

  inFlight.set(year, promise);
  return promise;
}

export function findDayInYears(
  isoDate: string,
  loadedDays: LiturgicalDay[]
): LiturgicalDay | null {
  return loadedDays.find((d) => d.date === isoDate) ?? null;
}
