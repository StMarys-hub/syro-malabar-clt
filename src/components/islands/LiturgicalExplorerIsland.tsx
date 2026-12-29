import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Printer,
} from 'lucide-react';
import { buildEphphathaReadingUrl } from '../../lib/ephphathaLink';
import { fetchLiturgyYear } from '../../lib/liturgyClient';
import {
  getCharlotteDateIso,
  getSeasonMeta,
  LITURGICAL_SEASONS,
} from '../../lib/liturgySeasons';
import type { LiturgicalDay, LiturgicalSeasonId } from '../../types/parish';
import MarThomaCrossIcon from '../ui/MarThomaCrossIcon';

const CELEBRATION_RANK_LABELS: Record<
  LiturgicalDay['rank'],
  { label: string; hint: string }
> = {
  solemnity: {
    label: 'Major Feast (Solemnity / Thirunal)',
    hint: 'Highest liturgical degree celebrating mysteries of Our Lord, Our Blessed Mother, or principal Apostles',
  },
  feast: {
    label: 'Feast Day (Thirunal)',
    hint: 'Liturgical feast day with dedicated proper Scripture readings',
  },
  sunday: {
    label: "Lord's Day (Sunday)",
    hint: 'Weekly celebration of the Resurrection with Sunday Qurbana lectionary readings',
  },
  memorial: {
    label: 'Saint Commemoration',
    hint: 'Commemoration (Ormma) of a Saint or Martyr within the liturgical season',
  },
  feria: {
    label: 'Seasonal Weekday',
    hint: 'Ordinary weekday (ferial liturgy) following the current Syro-Malabar liturgical season',
  },
};

const SEASON_ANAPHORA_CUE: Record<LiturgicalSeasonId, string> = {
  subara: 'Anaphora of Mar Theodore (or Addai & Mari)',
  yalda: 'Anaphora of Mar Theodore (or Addai & Mari)',
  denha: 'Anaphora of Mar Theodore (or Addai & Mari); Mar Nestorius on Epiphany',
  'sawma-rabba': 'Anaphora of Mar Theodore (or Addai & Mari); Mar Nestorius on Pesaha Thursday',
  qyamta: 'Anaphora of Mar Addai & Mar Mari',
  slihe: 'Anaphora of Mar Addai & Mar Mari',
  qaita: 'Anaphora of Mar Addai & Mar Mari',
  'eliya-sliba-muse': 'Anaphora of Mar Addai & Mar Mari',
  'qudash-edta': 'Anaphora of Mar Addai & Mar Mari',
};

interface Props {
  initialDateIso: string;
  initialDay: LiturgicalDay;
  initialMonthDays: LiturgicalDay[];
  availableYears: number[];
  liturgyDataBaseUrl: string;
}

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function LiturgicalExplorerIsland({
  initialDateIso,
  initialDay,
  initialMonthDays,
  availableYears,
  liturgyDataBaseUrl,
}: Props) {
  const [selectedIso, setSelectedIso] = useState<string>(initialDateIso);
  const [viewMonthKey, setViewMonthKey] = useState<string>(initialDateIso.slice(0, 7));
  const [activeSeasonFilter, setActiveSeasonFilter] = useState<LiturgicalSeasonId | 'all'>('all');
  const [sacristyMode, setSacristyMode] = useState<boolean>(false);
  const [daysByYear, setDaysByYear] = useState<Record<number, LiturgicalDay[]>>(() => ({
    [Number(initialDateIso.slice(0, 4))]: initialMonthDays,
  }));
  const [loadedFullYears, setLoadedFullYears] = useState<Record<number, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const userTouchedRef = useRef(false);

  const minYear = availableYears[0] ?? 2026;
  const maxYear = availableYears[availableYears.length - 1] ?? 2028;

  const ensureYearLoaded = async (year: number): Promise<LiturgicalDay[]> => {
    if (loadedFullYears[year] && daysByYear[year]) {
      return daysByYear[year];
    }
    const ds = await fetchLiturgyYear(year, liturgyDataBaseUrl);
    if (ds?.days) {
      setDaysByYear((prev) => ({ ...prev, [year]: ds.days }));
      setLoadedFullYears((prev) => ({ ...prev, [year]: true }));
      return ds.days;
    }
    return daysByYear[year] ?? [];
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'sacristy') {
      setSacristyMode(true);
    }

    const todayIso = getCharlotteDateIso();
    const todayYr = Number(todayIso.slice(0, 4));
    const initialYr = Number(initialDateIso.slice(0, 4));
    const targetIso =
      !userTouchedRef.current &&
      todayIso !== initialDateIso &&
      todayYr >= minYear &&
      todayYr <= maxYear
        ? todayIso
        : initialDateIso;

    if (targetIso !== initialDateIso) {
      setSelectedIso(targetIso);
      setViewMonthKey(targetIso.slice(0, 7));
    }

    const targetYr = Number(targetIso.slice(0, 4));
    Promise.all([
      ensureYearLoaded(targetYr),
      targetYr !== initialYr ? ensureYearLoaded(initialYr) : Promise.resolve([]),
    ]).finally(() => {
      setHydrated(true);
    });
  }, [initialDateIso, liturgyDataBaseUrl]);

  // Load any newly viewed/selected year on demand
  useEffect(() => {
    const selYear = Number(selectedIso.slice(0, 4));
    const viewYear = Number(viewMonthKey.slice(0, 4));
    if (selYear >= minYear && selYear <= maxYear && !loadedFullYears[selYear]) {
      void ensureYearLoaded(selYear);
    }
    if (viewYear >= minYear && viewYear <= maxYear && !loadedFullYears[viewYear]) {
      void ensureYearLoaded(viewYear);
    }
  }, [selectedIso, viewMonthKey, minYear, maxYear, loadedFullYears]);

  const allLoadedDays = useMemo(() => {
    return Object.keys(daysByYear)
      .map(Number)
      .sort((a, b) => a - b)
      .flatMap((y) => daysByYear[y] ?? []);
  }, [daysByYear]);

  const selectedDay: LiturgicalDay = useMemo(() => {
    const exact = allLoadedDays.find((d) => d.date === selectedIso);
    if (exact) return exact;
    return initialDay;
  }, [allLoadedDays, selectedIso, initialDay]);

  const selectedSeason = getSeasonMeta(selectedDay.season_id);

  const availableMonths = useMemo(() => {
    const list: string[] = [];
    for (const yr of availableYears) {
      for (let m = 1; m <= 12; m++) {
        list.push(`${yr}-${String(m).padStart(2, '0')}`);
      }
    }
    return list;
  }, [availableYears]);

  const monthDays = useMemo(
    () => allLoadedDays.filter((d) => d.date.startsWith(viewMonthKey)),
    [allLoadedDays, viewMonthKey]
  );

  const leadingBlankCount = useMemo(() => {
    if (monthDays.length === 0) return 0;
    const firstDate = new Date(`${monthDays[0].date}T12:00:00`);
    return firstDate.getDay();
  }, [monthDays]);

  const monthLabel = useMemo(() => {
    const [yr, mo] = viewMonthKey.split('-').map(Number);
    return new Date(yr, (mo || 1) - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewMonthKey]);

  function stepMonth(delta: number) {
    const idx = availableMonths.indexOf(viewMonthKey);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < availableMonths.length) {
      setViewMonthKey(availableMonths[nextIdx]);
    }
  }

  function jumpToToday() {
    userTouchedRef.current = true;
    const today = getCharlotteDateIso();
    setSelectedIso(today);
    setViewMonthKey(today.slice(0, 7));
    setActiveSeasonFilter('all');
  }

  async function jumpToNextSunday() {
    userTouchedRef.current = true;
    const today = getCharlotteDateIso();
    const yr = Number(today.slice(0, 4));
    const yrDays = await ensureYearLoaded(yr);
    const sun = yrDays.find((d) => d.date >= today && d.weekday === 'Sunday');
    if (sun) {
      setSelectedIso(sun.date);
      setViewMonthKey(sun.date.slice(0, 7));
      setActiveSeasonFilter('all');
    }
  }

  async function jumpToSeason(seasonId: LiturgicalSeasonId) {
    userTouchedRef.current = true;
    setActiveSeasonFilter(seasonId);
    const today = getCharlotteDateIso();
    const yr = Number(today.slice(0, 4));
    const yrDays = await ensureYearLoaded(yr);
    const match =
      yrDays.find((d) => d.date >= today && d.season_id === seasonId) ??
      yrDays.find((d) => d.season_id === seasonId);
    if (match) {
      setSelectedIso(match.date);
      setViewMonthKey(match.date.slice(0, 7));
    }
  }

  const formattedSelectedDate = new Date(`${selectedDay.date}T12:00:00`).toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }
  );

  const selectedYearLoaded = Boolean(loadedFullYears[Number(selectedIso.slice(0, 4))]);

  return (
    <div className="space-y-8" data-hydrated={hydrated && selectedYearLoaded ? 'true' : 'false'}>
      {/* 9-Season Syro-Malabar Liturgical Cycle Ribbon (hidden when printing Sacristy sheet) */}
      <div className="sanctuary-card no-print p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
              Nine Liturgical Seasons of the Syro-Malabar Church
            </p>
            <p className="text-sm text-[#475569]">
              Select any season to jump directly to its liturgical weeks and Qurbana readings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeSeasonFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveSeasonFilter('all')}
                className="rounded-full border border-[#E3DCD2] bg-[#FAF8F5] px-3 py-1 text-xs font-bold text-[#1E3A5F] hover:bg-[#EEF3F8]"
              >
                Reset Filter
              </button>
            )}
            <button
              type="button"
              onClick={() => setSacristyMode((v) => !v)}
              aria-pressed={sacristyMode}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                sacristyMode
                  ? 'bg-[#1E3A5F] text-white'
                  : 'border border-[#1E3A5F]/25 bg-[#FAF8F5] text-[#1E3A5F] hover:bg-[#EEF3F8]'
              }`}
            >
              {sacristyMode ? 'Sacristy / Lector Mode: On' : 'Priest / Lector View'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C49A45]/60 bg-[#FEF9E7] px-3.5 py-1.5 text-xs font-bold text-[#7A5616] hover:bg-[#C49A45] hover:text-[#13294B]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Syro-Malabar liturgical seasons">
          {LITURGICAL_SEASONS.map((s) => {
            const isSelected = selectedDay.season_id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => void jumpToSeason(s.id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition ring-1 ${
                  isSelected
                    ? 'ring-2 ring-[#1E3A5F] shadow-xs'
                    : 'ring-black/10 opacity-90 hover:opacity-100'
                }`}
                style={{ backgroundColor: s.badge_bg, color: s.badge_text }}
              >
                <span>{s.name_en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Calendar + Lectionary Reader */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Month Calendar Grid (hidden on print & compact in Sacristy mode) */}
        <div
          className={`sanctuary-card no-print p-5 sm:p-6 ${
            sacristyMode ? 'lg:col-span-4' : 'lg:col-span-5'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              disabled={availableMonths.indexOf(viewMonthKey) <= 0}
              aria-label="Previous month"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] text-[#1E3A5F] hover:bg-[#EEF3F8] disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-xl font-bold text-[#1E3A5F] sm:text-2xl">
              {monthLabel}
            </h2>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              disabled={availableMonths.indexOf(viewMonthKey) >= availableMonths.length - 1}
              aria-label="Next month"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] text-[#1E3A5F] hover:bg-[#EEF3F8] disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Jump Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DCD2] pb-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={jumpToToday}
                className="rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#13294B]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => void jumpToNextSunday()}
                className="rounded-lg border border-[#E3DCD2] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#1E3A5F] hover:bg-[#EEF3F8]"
              >
                Next Sunday
              </button>
            </div>
            <label className="sr-only" htmlFor="liturgy-date-input">
              Jump to date
            </label>
            <input
              id="liturgy-date-input"
              type="date"
              min={`${minYear}-01-01`}
              max={`${maxYear}-12-31`}
              value={selectedIso}
              onChange={(e) => {
                if (e.target.value) {
                  userTouchedRef.current = true;
                  setSelectedIso(e.target.value);
                  setViewMonthKey(e.target.value.slice(0, 7));
                }
              }}
              className="rounded-lg border border-[#E3DCD2] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E293B]"
            />
          </div>

          {/* Weekday Headers */}
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-bold text-[#475569]">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className={wd === 'Sun' ? 'text-[#8C1D2C]' : ''}>
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="mt-2 grid grid-cols-7 gap-1">
            {Array.from({ length: leadingBlankCount }).map((_, i) => (
              <div key={`blank-${i}`} className="h-11" aria-hidden="true" />
            ))}
            {monthDays.map((d) => {
              const dayNum = Number(d.date.slice(8, 10));
              const isSelected = d.date === selectedIso;
              const isSunday = d.weekday === 'Sunday';
              const hasFeast = d.rank === 'solemnity' || d.rank === 'feast' || d.feasts.length > 0;
              const dimmed =
                activeSeasonFilter !== 'all' && d.season_id !== activeSeasonFilter;
              const sMeta = getSeasonMeta(d.season_id);

              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => {
                    userTouchedRef.current = true;
                    setSelectedIso(d.date);
                  }}
                  aria-label={`${d.date}: ${d.liturgical_title_en}`}
                  aria-pressed={isSelected}
                  className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-sm font-bold transition ${
                    isSelected
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : isSunday
                        ? 'bg-[#FDEDEC]/70 text-[#8C1D2C] hover:bg-[#FDEDEC]'
                        : 'bg-[#FAF8F5] text-[#1E293B] hover:bg-[#EEF3F8]'
                  } ${dimmed ? 'opacity-35' : ''}`}
                >
                  <span>{dayNum}</span>
                  <span
                    className="mt-0.5 h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected
                        ? '#C49A45'
                        : hasFeast
                          ? '#8C1D2C'
                          : sMeta.theme_color,
                    }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#E3DCD2] pt-3 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8C1D2C]" /> Sunday / Feast
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1E3A5F]" /> Selected Day
            </span>
          </div>
        </div>

        {/* Right: Selected Day Lectionary & Liturgical Proper (Printable Sacristy Sheet) */}
        <div
          aria-live="polite"
          className={`sanctuary-card-gold print-sheet p-6 sm:p-8 ${
            sacristyMode ? 'lg:col-span-8' : 'lg:col-span-7'
          }`}
        >
          {/* Print-Only Parish Header */}
          <div className="print-only mb-4 border-b border-black pb-2">
            <p className="text-xs font-bold uppercase tracking-wider">
              St. Mary&apos;s Syro-Malabar Catholic Church, Charlotte, NC — Sacristy &amp; Lector Sheet
            </p>
            <p className="text-xs">
              715 E Arrowood Rd, Charlotte, NC 28217 • Sunday Qurbana: 8:00 AM (Malayalam) &amp; 10:30 AM (English on 1st &amp; 3rd Sun)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ring-1 ring-black/10"
              style={{
                backgroundColor: selectedSeason.badge_bg,
                color: selectedSeason.badge_text,
              }}
            >
              <MarThomaCrossIcon className="h-3.5 w-3.5" />
              <span>
                {selectedDay.season_name_en} • Week {selectedDay.week_number}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#475569]">
              <CalendarDays className="h-4 w-4 text-[#7A5616]" aria-hidden="true" />
              <span>{formattedSelectedDate}</span>
            </span>
          </div>

          <h3 className="mt-3 font-serif text-2xl font-bold leading-snug text-[#1E3A5F] sm:text-3xl">
            {selectedDay.liturgical_title_en}
          </h3>
          <p className="lang-ml mt-1 text-base font-semibold text-[#475569]" lang="ml">
            {selectedDay.liturgical_title_ml}
          </p>

          {/* Badges: Celebration Degree, Obligation, Fasting */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              title={CELEBRATION_RANK_LABELS[selectedDay.rank]?.hint}
              className="rounded-lg bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#1E3A5F]"
            >
              {CELEBRATION_RANK_LABELS[selectedDay.rank]?.label ?? selectedDay.rank}
            </span>
            {selectedDay.is_day_of_obligation && (
              <span className="rounded-lg bg-[#FDEDEC] px-3 py-1 text-xs font-bold text-[#8C1D2C]">
                Holy Day of Obligation
              </span>
            )}
            <span
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                selectedDay.fasting_observance === 'none'
                  ? 'bg-[#E9F7EF] text-[#1E6B43]'
                  : 'bg-[#F5EEF8] text-[#5B2C6F]'
              }`}
            >
              {selectedDay.fasting_label_en}
            </span>
          </div>

          {/* Sacristy / Celebrant Rubric Cue (visible in Sacristy mode and always on print) */}
          <div
            className={`mt-4 rounded-xl border border-[#1E3A5F]/20 bg-[#EEF3F8]/60 p-3.5 text-xs text-[#1E293B] ${
              sacristyMode ? 'block' : 'print-only'
            }`}
          >
            <p className="font-extrabold uppercase tracking-wider text-[#1E3A5F]">
              Celebrant &amp; Sacristy Reference
            </p>
            <p className="mt-1">
              <strong>Traditional Anaphora:</strong> {SEASON_ANAPHORA_CUE[selectedDay.season_id]}
            </p>
            <p className="mt-0.5">
              <strong>Sunday Language Rotation:</strong> 8:00 AM Malayalam · 10:30 AM English (1st &amp; 3rd Sundays) / Malayalam (2nd, 4th &amp; 5th Sundays).
            </p>
          </div>

          {/* Feast Commemorations */}
          {selectedDay.feasts.length > 0 && (
            <div className="mt-5 rounded-xl border border-[#C49A45]/40 bg-[#FEF9E7]/60 p-4">
              <p className="text-xs font-extrabold tracking-wider uppercase text-[#7A5616]">
                Feast &amp; Saint Commemoration
              </p>
              <ul className="mt-1.5 space-y-1">
                {selectedDay.feasts.map((f) => (
                  <li key={f.name_en} className="text-sm font-bold text-[#1E3A5F]">
                    {f.name_en}
                    {f.name_ml && (
                      <>
                        {' '}
                        <span className="lang-ml font-normal text-[#475569]" lang="ml">
                          ({f.name_ml})
                        </span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Syro-Malabar Qurbana Bible Readings (Deep-linked to Ephphatha) */}
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
                Holy Qurbana Lectionary Readings
              </h4>
              <span className="no-print text-xs font-medium text-[#475569]">
                Tap any reading to open verses in Ephphatha (EN &amp; ML)
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                selectedDay.readings.old_testament_1,
                selectedDay.readings.old_testament_2,
                selectedDay.readings.epistle,
                selectedDay.readings.gospel,
              ]
                .filter((r): r is NonNullable<typeof r> => Boolean(r))
                .map((r) => {
                  const isGospel = r.label.toLowerCase().includes('gospel');
                  return (
                    <a
                      key={`${r.label}-${r.reference}`}
                      href={buildEphphathaReadingUrl(r.reference, r.label)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Read ${r.label}: ${r.reference} in Ephphatha Bible app`}
                      className={`group flex flex-col justify-between rounded-xl border p-4 transition hover:-translate-y-0.5 hover:border-[#1E3A5F] hover:shadow-sm ${
                        isGospel
                          ? 'border-[#C49A45] bg-[#FEF9E7]/80'
                          : 'border-[#E3DCD2] bg-[#FAF8F5]'
                      }`}
                    >
                      <div>
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7A5616]">
                          <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{r.label}</span>
                        </p>
                        <p className="mt-1.5 font-serif text-lg font-bold text-[#1E3A5F] group-hover:text-[#235789]">
                          {r.reference}
                        </p>
                        {r.theme && (
                          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                            {r.theme}
                          </p>
                        )}
                      </div>
                      <p className="no-print mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#235789] group-hover:text-[#1E3A5F]">
                        <span>Read in Ephphatha</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </p>
                    </a>
                  );
                })}
            </div>
          </div>

          {/* Co-Occurring Feast / Proper Reading Sets */}
          {selectedDay.alternate_reading_sets &&
            selectedDay.alternate_reading_sets.length > 0 && (
              <div className="mt-6 space-y-4">
                {selectedDay.alternate_reading_sets.map((altSet) => {
                  const altItems = [
                    altSet.readings.old_testament_1,
                    altSet.readings.old_testament_2,
                    altSet.readings.epistle,
                    altSet.readings.gospel,
                  ].filter((r): r is NonNullable<typeof r> => Boolean(r));

                  return (
                    <div
                      key={altSet.title}
                      className="rounded-xl border border-[#C49A45]/45 bg-[#FEF9E7]/40 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-serif text-lg font-bold text-[#1E3A5F]">
                          {altSet.title}
                        </h4>
                        <span className="text-[11px] font-bold tracking-wider uppercase text-[#7A5616]">
                          Feast Proper Readings
                        </span>
                      </div>
                      {altSet.notes && (
                        <p className="mt-1 text-xs text-[#475569]">{altSet.notes}</p>
                      )}
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {altItems.map((r) => {
                          const isGospel = r.label.toLowerCase().includes('gospel');
                          return (
                            <a
                              key={`${altSet.title}-${r.label}-${r.reference}`}
                              href={buildEphphathaReadingUrl(
                                r.reference,
                                `${altSet.title} — ${r.label}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Read ${altSet.title} ${r.label}: ${r.reference} in Ephphatha Bible app`}
                              className={`group flex flex-col justify-between rounded-xl border p-3.5 transition hover:-translate-y-0.5 hover:border-[#1E3A5F] hover:shadow-xs ${
                                isGospel
                                  ? 'border-[#C49A45] bg-white'
                                  : 'border-[#E3DCD2] bg-white/85'
                              }`}
                            >
                              <div>
                                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7A5616]">
                                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{r.label}</span>
                                </p>
                                <p className="mt-1 font-serif text-base font-bold text-[#1E3A5F] group-hover:text-[#235789]">
                                  {r.reference}
                                </p>
                                {r.theme && (
                                  <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                                    {r.theme}
                                  </p>
                                )}
                              </div>
                              <p className="no-print mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#235789] group-hover:text-[#1E3A5F]">
                                <span>Read in Ephphatha</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </p>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          {/* Season Context & Official Source Provenance */}
          <div className="mt-6 rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] p-4 text-sm text-[#475569]">
            <p className="font-semibold text-[#1E3A5F]">{selectedDay.liturgical_notes}</p>
            <p className="mt-1">{selectedSeason.description}</p>
            <p className="mt-3 border-t border-[#E3DCD2] pt-2.5 text-xs text-[#64748B]">
              <span className="font-bold text-[#1E3A5F]">Official Source:</span>{' '}
              {selectedDay.source_attribution}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
