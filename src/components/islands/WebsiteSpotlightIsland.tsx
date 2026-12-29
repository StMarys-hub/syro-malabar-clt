import { useEffect, useState } from 'react';
import { Calendar, Expand, ExternalLink, MapPin } from 'lucide-react';
import { SOCIAL_LINKS } from '../../data/parishContent';
import { fetchActiveWebsiteSpotlights } from '../../lib/parishApi';
import type { WebsiteSpotlightNotice } from '../../types/parish';
import MediaLightbox, { isImageFlyer, type LightboxMediaItem } from './MediaLightbox';

interface Props {
  bulletinsHref: string;
}

export default function WebsiteSpotlightIsland({ bulletinsHref }: Props) {
  const [featured, setFeatured] = useState<WebsiteSpotlightNotice | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetchActiveWebsiteSpotlights().then((list) => {
      if (!active) return;
      const posterNotice = list.find(
        (n) =>
          (n.display_mode === 'poster_spotlight' || n.display_mode === 'banner_and_poster') &&
          isImageFlyer(n.flyer_url, n.flyer_mime_type)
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

  const bodyText =
    featured.description && featured.description.trim() !== featured.title.trim()
      ? featured.description
      : featured.summary_preview && featured.summary_preview.trim() !== featured.title.trim()
        ? featured.summary_preview
        : '';

  const lightboxItems: LightboxMediaItem[] = [
    {
      src: featured.flyer_url,
      alt: `${featured.title} event poster`,
      title: featured.title,
      category: featured.category_badge || 'Featured Parish Event',
      caption: bodyText || undefined,
      metaPrimary: featured.event_date_label || undefined,
      metaSecondary: featured.location_label || undefined,
      openOriginalUrl: featured.flyer_url,
    },
  ];

  return (
    <section
      id="parish-website-spotlight"
      aria-label="Featured Parish Event Poster"
      className="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-8"
    >
      <div className="sanctuary-card-gold relative grid grid-cols-1 items-center gap-6 overflow-hidden bg-gradient-to-br from-white via-white to-[#FAF8F5] p-5 sm:p-7 md:grid-cols-[minmax(280px,390px)_1fr] md:gap-9 lg:p-8">
        {/* Interactive Framed Poster Mat — opens in Gallery-Style Lightbox */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Enlarge ${featured.title} poster`}
          className="group relative mx-auto block w-full max-w-[390px] cursor-zoom-in overflow-hidden rounded-xl border border-[#E3DCD2] bg-gradient-to-br from-[#F2ECE3] via-[#FAF8F5] to-[#EAE1D3] p-2.5 text-left shadow-[0_12px_28px_-12px_rgba(19,41,75,0.22)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C49A45]/70 hover:shadow-[0_18px_36px_-14px_rgba(19,41,75,0.28)]"
        >
          <div className="relative overflow-hidden rounded-lg bg-[#13294B]/5 ring-1 ring-[#13294B]/8">
            <img
              src={featured.flyer_url}
              alt={`${featured.title} event poster`}
              loading="eager"
              className="block max-h-[460px] w-full object-contain transition duration-300 group-hover:scale-[1.02]"
            />
            <span
              className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#13294B]/88 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#F5DEB3] shadow-sm backdrop-blur-xs transition group-hover:bg-[#13294B] group-hover:text-white"
              aria-hidden="true"
            >
              <Expand className="h-3.5 w-3.5" />
              <span>Tap to Enlarge</span>
            </span>
          </div>
        </button>

        {/* Editorial Details Column */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-[#C49A45]/45 bg-[#FEF9E7] px-3 py-1 text-xs font-extrabold tracking-[0.06em] uppercase text-[#7A5616]">
              {featured.category_badge || 'Special Notice'}
            </span>
            <span className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
              Featured Parish Event
            </span>
          </div>

          <h2 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight text-[#13294B] sm:text-[2.125rem]">
            {featured.title}
          </h2>

          {(featured.event_date_label || featured.location_label) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] px-4 py-3 text-[13px] font-semibold sm:text-sm">
              {featured.event_date_label && (
                <span className="inline-flex items-center gap-2 text-[#7A5616]">
                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{featured.event_date_label}</span>
                </span>
              )}
              {featured.location_label && (
                <span className="inline-flex items-center gap-2 text-[#1E293B]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#1E3A5F]" aria-hidden="true" />
                  <span>{featured.location_label}</span>
                </span>
              )}
            </div>
          )}

          {bodyText && (
            <p className="max-w-prose text-[15.5px] leading-[1.7] text-[#334155] sm:text-base">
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
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#C49A45]/60 bg-[#FEF9E7] px-4 py-2 text-sm font-bold text-[#7A5616] transition hover:bg-[#F7EBC5]"
            >
              <Expand className="h-4 w-4" aria-hidden="true" />
              <span>Enlarge Poster</span>
            </button>
            <a
              href={bulletinsHref}
              className="inline-flex min-h-10 items-center rounded-full border border-[#1E3A5F]/25 bg-white px-4 py-2 text-sm font-bold text-[#1E3A5F] transition hover:bg-[#EEF3F8]"
            >
              All Parish Notices →
            </a>
          </div>
        </div>
      </div>

      <MediaLightbox
        items={lightboxItems}
        activeIndex={lightboxOpen ? 0 : null}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
}
