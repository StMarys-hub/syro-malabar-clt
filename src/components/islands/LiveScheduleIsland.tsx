import { useEffect, useMemo, useState } from 'react';
import { Clock, MapPin, Radio } from 'lucide-react';
import { FALLBACK_REGULAR_SCHEDULES } from '../../data/parishContent';
import { fetchLiveRegularSchedules } from '../../lib/parishApi';
import type { DataSourceStatus, RegularScheduleItem } from '../../types/parish';

interface Props {
  compact?: boolean;
  worshipHref?: string;
}

export default function LiveScheduleIsland({ compact = false, worshipHref }: Props) {
  const [schedules, setSchedules] = useState<RegularScheduleItem[]>(
    FALLBACK_REGULAR_SCHEDULES
  );
  const [source, setSource] = useState<DataSourceStatus>('fallback');

  useEffect(() => {
    let active = true;
    fetchLiveRegularSchedules().then((res) => {
      if (!active) return;
      setSchedules(res.schedules);
      setSource(res.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, RegularScheduleItem[]>();
    for (const item of schedules) {
      const grp = item.group_name || 'Holy Qurbana Schedule';
      const arr = map.get(grp) ?? [];
      arr.push(item);
      map.set(grp, arr);
    }
    return Array.from(map.entries());
  }, [schedules]);

  if (compact) {
    return (
      <article
        className="sanctuary-card-gold flex h-full flex-col justify-between p-6 sm:p-7"
        aria-labelledby="home-schedule-heading"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
              Worship With Us
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3F8] px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
              <Radio className="h-3 w-3 text-[#1E6B43]" aria-hidden="true" />
              <span>{source === 'live' ? 'Synced with Parish App' : 'Regular Parish Schedule'}</span>
            </span>
          </div>

          <h2
            id="home-schedule-heading"
            className="mt-1 font-serif text-2xl font-bold text-[#1E3A5F]"
          >
            Holy Qurbana &amp; Novena Schedule
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            715 E Arrowood Rd, Charlotte, NC 28217
          </p>

          <ul className="tabular-times mt-4 divide-y divide-[#E3DCD2] border-t border-[#E3DCD2]">
            {schedules.slice(0, 8).map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex items-baseline gap-2">
                  <span className="w-24 shrink-0 text-xs font-extrabold uppercase tracking-wide text-[#1E3A5F]">
                    {item.day_label}
                  </span>
                  <span className="text-sm font-semibold text-[#1E293B]">{item.title}</span>
                </div>
                <span className="text-sm font-bold text-[#8C1D2C] sm:text-right">
                  {item.time_label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {worshipHref && (
          <div className="mt-4 flex items-center justify-between border-t border-[#E3DCD2] pt-4">
            <span className="text-xs text-[#475569]">
              Includes SC Missions (Blythewood &amp; Greer)
            </span>
            <a
              href={worshipHref}
              className="text-sm font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
            >
              Full Schedule &amp; Sacraments →
            </a>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
            Liturgical Timings
          </p>
          <h2 className="font-serif text-2xl font-bold text-[#1E3A5F] sm:text-3xl">
            Holy Qurbana, Novenas &amp; Mission Schedules
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#1E3A5F]">
          <Radio className="h-3.5 w-3.5 text-[#1E6B43]" aria-hidden="true" />
          <span>
            {source === 'live'
              ? 'Live Sync from Parish App'
              : source === 'cache'
                ? 'Cached Schedule'
                : 'Verified Regular Schedule'}
          </span>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {grouped.map(([groupName, items]) => (
          <section key={groupName} className="sanctuary-card p-6">
            <h3 className="font-serif text-xl font-bold text-[#1E3A5F]">{groupName}</h3>
            <ul className="tabular-times mt-4 divide-y divide-[#E3DCD2]">
              {items.map((item) => (
                <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold uppercase tracking-wide text-[#7A5616]">
                      {item.day_label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FDEDEC] px-2.5 py-0.5 text-sm font-bold text-[#8C1D2C]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.time_label}</span>
                    </span>
                  </div>
                  <p className="mt-1 text-base font-bold text-[#1E293B]">{item.title}</p>
                  {item.location && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[#475569]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7A5616]" aria-hidden="true" />
                      <span>{item.location}</span>
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-1 text-xs italic text-[#475569]">{item.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
