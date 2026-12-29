import { useEffect, useState } from 'react';
import { Calendar, ExternalLink, MapPin } from 'lucide-react';
import { SOCIAL_LINKS } from '../../data/parishContent';
import { fetchActiveWebsiteSpotlights } from '../../lib/parishApi';
import type { WebsiteSpotlightNotice } from '../../types/parish';

interface Props {
  bulletinsHref: string;
}

function formatUntilLabel(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function isImagePoster(notice: WebsiteSpotlightNotice): boolean {
  if (!notice.flyer_url) return false;
  if (!notice.flyer_mime_type) return true;
  return notice.flyer_mime_type.toLowerCase().startsWith('image/');
}

export default function WebsiteSpotlightIsland({ bulletinsHref }: Props) {
  const [featured, setFeatured] = useState<WebsiteSpotlightNotice | null>(null);

  useEffect(() => {
    let active = true;

    fetchActiveWebsiteSpotlights().then((list) => {
      if (!active) return;
      const posterNotice = list.find(
        (n) =>
          (n.display_mode === 'poster_spotlight' || n.display_mode === 'banner_and_poster') &&
          isImagePoster(n)
      );
      setFeatured(posterNotice ?? null);
    });

    return () => {
      active = false;
    };
  }, []);

  if (!featured || !featured.flyer_url) {
    return null;
  }

  const untilLabel = formatUntilLabel(featured.expires_at);
  const bodyText =
    featured.description && featured.description.trim() !== featured.title.trim()
      ? featured.description
      : featured.summary_preview && featured.summary_preview.trim() !== featured.title.trim()
        ? featured.summary_preview
        : '';

  return (
    <section
      id="parish-website-spotlight"
      aria-label="Featured Parish Event Poster"
      className="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-8"
    >
      <div className="sanctuary-card-gold grid grid-cols-1 items-center gap-6 p-5 sm:p-7 md:grid-cols-[minmax(280px,380px)_1fr] md:gap-8">
        {/* Subtle Enlarged Default Poster Presentation (non-interactive, matches Sanctuary layout) */}
        <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-xl border border-[#E3DCD2] bg-[#F2ECE3] shadow-md">
          <img
            src={featured.flyer_url}
            alt={`${featured.title} event poster`}
            loading="eager"
            className="block max-h-[480px] w-full bg-[#F2ECE3] object-contain"
          />
        </div>

        {/* Event Details Column */}
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#C49A45]/45 bg-[#FEF9E7] px-3 py-1 text-xs font-extrabold tracking-[0.06em] uppercase text-[#7A5616]">
              {featured.category_badge || 'Special Notice'}
            </span>
            {untilLabel && (
              <span className="inline-flex items-center rounded-full border border-[#E3DCD2] bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#1E3A5F]">
                Active until {untilLabel}
              </span>
            )}
          </div>

          <h2 className="font-serif text-2xl font-bold leading-tight text-[#13294B] sm:text-3xl">
            {featured.title}
          </h2>

          {(featured.event_date_label || featured.location_label) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-bold">
              {featured.event_date_label && (
                <span className="inline-flex items-center gap-1.5 text-[#7A5616]">
                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{featured.event_date_label}</span>
                </span>
              )}
              {featured.location_label && (
                <span className="inline-flex items-center gap-1.5 text-[#475569]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#1E3A5F]" aria-hidden="true" />
                  <span>{featured.location_label}</span>
                </span>
              )}
            </div>
          )}

          {bodyText && (
            <p className="text-[15.5px] leading-relaxed text-[#475569] sm:text-base">
              {bodyText}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_LINKS.parishApp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#13294B] px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#1E3A5F]"
            >
              <span>View Full Details in Parish App</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={bulletinsHref}
              className="inline-flex min-h-10 items-center rounded-full border border-[#1E3A5F]/25 bg-white px-4 py-2 text-sm font-bold text-[#1E3A5F] transition hover:bg-[#EEF3F8]"
            >
              All Parish Notices →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
