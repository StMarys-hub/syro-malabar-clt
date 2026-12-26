import { useEffect, useState } from 'react';
import { Calendar, MapPin, Radio } from 'lucide-react';
import { fetchLiveMinistryUpdates } from '../../lib/parishApi';
import type { MinistryUpdate } from '../../types/parish';

export default function LiveMinistryUpdatesIsland() {
  const [updates, setUpdates] = useState<MinistryUpdate[]>([]);

  useEffect(() => {
    let active = true;
    fetchLiveMinistryUpdates(6).then((res) => {
      if (!active) return;
      setUpdates(res.updates);
    });
    return () => {
      active = false;
    };
  }, []);

  if (updates.length === 0) {
    return null;
  }

  return (
    <section className="mb-12 space-y-4" aria-labelledby="live-ministry-updates-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
            Recent Ministry Dispatch
          </p>
          <h2
            id="live-ministry-updates-heading"
            className="font-serif text-2xl font-bold text-[#1E3A5F]"
          >
            Live Ministry Updates
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#1E3A5F]">
          <Radio className="h-3.5 w-3.5 text-[#1E6B43]" aria-hidden="true" />
          <span>Synced with Parish App</span>
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {updates.map((u) => (
          <article key={u.id} className="sanctuary-card-gold p-5">
            <span className="rounded-full bg-[#EEF3F8] px-2.5 py-0.5 text-xs font-bold text-[#1E3A5F]">
              {u.ministry_name}
            </span>
            <h3 className="mt-2.5 font-serif text-xl font-bold text-[#1E3A5F]">{u.title}</h3>
            {(u.event_date_label || u.location_label) && (
              <div className="mt-1.5 space-y-0.5 text-xs font-semibold text-[#7A5616]">
                {u.event_date_label && (
                  <p className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{u.event_date_label}</span>
                  </p>
                )}
                {u.location_label && (
                  <p className="flex items-center gap-1 text-[#475569]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{u.location_label}</span>
                  </p>
                )}
              </div>
            )}
            <p className="mt-2.5 whitespace-pre-line text-sm text-[#475569]">{u.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
