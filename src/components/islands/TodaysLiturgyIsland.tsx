import { useEffect, useState } from 'react';
import { BookOpen, Calendar, ExternalLink } from 'lucide-react';
import { buildEphphathaReadingUrl } from '../../lib/ephphathaLink';
import { fetchLiturgyYear } from '../../lib/liturgyClient';
import { getCharlotteDateIso, getSeasonMeta } from '../../lib/liturgySeasons';
import type { LiturgicalDay } from '../../types/parish';
import MarThomaCrossIcon from '../ui/MarThomaCrossIcon';

interface Props {
  initialDay: LiturgicalDay;
  windowDays: LiturgicalDay[];
  liturgyHref: string;
  liturgyDataBaseUrl: string;
}

export default function TodaysLiturgyIsland({
  initialDay,
  windowDays,
  liturgyHref,
  liturgyDataBaseUrl,
}: Props) {
  const [day, setDay] = useState<LiturgicalDay>(initialDay);

  useEffect(() => {
    const todayIso = getCharlotteDateIso();
    if (todayIso === day.date) return;

    const fromWindow = windowDays.find((d) => d.date === todayIso);
    if (fromWindow) {
      setDay(fromWindow);
      return;
    }

    // Fetch only the active year's static JSON (never bundle multi-year JSON into client JS)
    const targetYear = Number(todayIso.slice(0, 4));
    fetchLiturgyYear(targetYear, liturgyDataBaseUrl).then((dataset) => {
      const found = dataset?.days.find((d) => d.date === todayIso);
      if (found) setDay(found);
    });
  }, [liturgyDataBaseUrl]);

  const season = getSeasonMeta(day.season_id);
  const formattedDate = new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const readingRows = [
    day.readings.old_testament_1,
    day.readings.old_testament_2,
    day.readings.epistle,
    day.readings.gospel,
  ].filter((r): r is NonNullable<typeof r> => Boolean(r));

  const primaryFeastAlt = day.alternate_reading_sets?.find(
    (a) => !a.title.endsWith('(Alternate)')
  );

  return (
    <article
      className="sanctuary-card-gold flex h-full flex-col justify-between p-6 sm:p-7"
      aria-labelledby="todays-readings-heading"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-black/10"
            style={{ backgroundColor: season.badge_bg, color: season.badge_text }}
          >
            <MarThomaCrossIcon className="h-3.5 w-3.5" />
            <span>{day.season_name_en}</span>
          </span>
          <span className="text-xs font-semibold text-[#475569]">{formattedDate}</span>
        </div>

        <p className="mt-3 text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
          Today&apos;s Syro-Malabar Liturgy &amp; Readings
        </p>
        <h2
          id="todays-readings-heading"
          className="mt-1 font-serif text-2xl font-bold leading-snug text-[#1E3A5F]"
        >
          {day.liturgical_title_en}
        </h2>
        <p className="lang-ml mt-0.5 text-sm font-semibold text-[#475569]" lang="ml">
          {day.liturgical_title_ml}
        </p>

        {/* Obligation & Fasting Pills */}
        <div className="mt-3 flex flex-wrap gap-2">
          {day.is_day_of_obligation && (
            <span className="rounded-md bg-[#FDEDEC] px-2.5 py-0.5 text-xs font-bold text-[#8C1D2C]">
              Day of Obligation
            </span>
          )}
          {day.fasting_observance !== 'none' && (
            <span className="rounded-md bg-[#F5EEF8] px-2.5 py-0.5 text-xs font-semibold text-[#5B2C6F]">
              {day.fasting_label_en}
            </span>
          )}
          <span className="rounded-md bg-[#EEF3F8] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A5F]">
            Week {day.week_number}
          </span>
        </div>

        {/* Syro-Malabar Qurbana Readings (Tap to Open in Ephphatha) */}
        <div className="mt-5 grid gap-2.5 border-t border-[#E3DCD2] pt-4 sm:grid-cols-2">
          {readingRows.map((item) => {
            const isGospel = item.label.toLowerCase().includes('gospel');
            return (
              <a
                key={`${item.label}-${item.reference}`}
                href={buildEphphathaReadingUrl(item.reference, item.label)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Read ${item.label}: ${item.reference} in Ephphatha Bible app`}
                className={`group flex flex-col justify-between rounded-xl border p-3 transition hover:border-[#1E3A5F] hover:shadow-xs ${
                  isGospel
                    ? 'border-[#C49A45]/60 bg-[#FEF9E7]/70'
                    : 'border-[#E3DCD2] bg-[#FAF8F5]'
                }`}
              >
                <div>
                  <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#7A5616]">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  <span className="mt-1 block font-serif text-base font-bold text-[#1E3A5F] group-hover:text-[#235789]">
                    {item.reference}
                  </span>
                </div>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#235789] group-hover:text-[#1E3A5F]">
                  <span>Read in Ephphatha</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>

        {/* Co-occurring Feast Proper Highlight (e.g., Feast of the Holy Family) */}
        {primaryFeastAlt && (
          <div className="mt-3 rounded-xl border border-[#C49A45]/45 bg-[#FEF9E7]/50 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1E3A5F]">
                Also Today: {primaryFeastAlt.title}
              </span>
              <a
                href={buildEphphathaReadingUrl(
                  primaryFeastAlt.readings.gospel.reference,
                  `${primaryFeastAlt.title} — Holy Gospel`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
              >
                <span>Gospel: {primaryFeastAlt.readings.gospel.reference}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E3DCD2] pt-4">
        <span className="text-xs text-[#475569]">Official Syro-Malabar Lectionary</span>
        <a
          href={liturgyHref}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Full Liturgical Calendar →</span>
        </a>
      </div>
    </article>
  );
}
