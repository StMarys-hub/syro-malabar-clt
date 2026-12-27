import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { ParishGalleryItem } from '../../data/parishContent';

interface Props {
  items: readonly ParishGalleryItem[];
  compact?: boolean;
  galleryHref?: string;
  totalCount?: number;
}

export default function ParishGalleryIsland({
  items,
  compact = false,
  galleryHref,
  totalCount,
}: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const item of items) {
      set.add(item.category);
    }
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    if (compact || activeCategory === 'All') return items;
    return items.filter((it) => it.category === activeCategory);
  }, [items, activeCategory, compact]);

  function updateScrollButtons() {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }

  useEffect(() => {
    if (!compact) return;
    updateScrollButtons();
    const onResize = () => updateScrollButtons();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [compact, filtered.length]);

  function scrollCarousel(direction: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.floor(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
            Sanctuary &amp; Parish Moments
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#1E3A5F]">
            Our Church &amp; Events Gallery
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#475569] sm:text-base">
            Glimpses of our consecrated Madbaha (sanctuary), church campus on Arrowood Rd, and annual parish feast celebrations.
          </p>
        </div>

        {compact && galleryHref ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5" role="group" aria-label="Scroll gallery">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll gallery left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E3DCD2] bg-white text-[#1E3A5F] shadow-xs transition hover:bg-[#EEF3F8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                disabled={!canScrollRight}
                aria-label="Scroll gallery right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E3DCD2] bg-white text-[#1E3A5F] shadow-xs transition hover:bg-[#EEF3F8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <a
              href={galleryHref}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#1E3A5F] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#13294B]"
            >
              <span>View All {totalCount ?? items.length} Parish Photos →</span>
            </a>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery photos">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeCategory === cat
                    ? 'bg-[#1E3A5F] text-white'
                    : 'border border-[#E3DCD2] bg-white text-[#1E293B] hover:bg-[#EEF3F8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Photo Strip (Horizontal Scroll Carousel on Home) OR Full Grid on /gallery */}
      <div
        ref={compact ? scrollerRef : undefined}
        onScroll={compact ? updateScrollButtons : undefined}
        className={
          compact
            ? 'mt-7 flex gap-5 overflow-x-auto pb-3 scroll-smooth snap-x snap-mandatory [scrollbar-width:thin]'
            : 'mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4'
        }
      >
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className={`sanctuary-card group flex flex-col overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-md ${
              compact ? 'w-[285px] shrink-0 snap-start sm:w-[300px]' : ''
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#13294B]">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute top-3 left-3 rounded-full bg-[#13294B]/85 px-2.5 py-0.5 text-[11px] font-bold text-[#F5DEB3] backdrop-blur-xs">
                {item.category}
              </span>
              <span
                className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1E3A5F] opacity-90 shadow-xs transition group-hover:bg-white group-hover:opacity-100"
                aria-hidden="true"
              >
                <Expand className="h-4 w-4" />
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="font-serif text-lg font-bold leading-snug text-[#1E3A5F]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {item.caption}
                </p>
              </div>
              {item.dateLabel && (
                <p className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-[#7A5616]">
                  {item.dateLabel}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Accessible Full-Screen Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#0B192F]/90 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#13294B] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#F5DEB3]">
                  {activePhoto.category}
                </span>
                <h3 className="font-serif text-xl font-bold text-white">
                  {activePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo viewer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[68vh] items-center justify-center bg-black/50 p-2 sm:p-4">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[64vh] w-auto rounded-lg object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#13294B]/85 text-white ring-1 ring-white/20 hover:bg-[#1E3A5F]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % filtered.length
                      )
                    }
                    aria-label="Next photo"
                    className="absolute right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#13294B]/85 text-white ring-1 ring-white/20 hover:bg-[#1E3A5F]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm text-slate-200">
              <p>{activePhoto.caption}</p>
              {activePhoto.dateLabel && (
                <span className="text-xs font-bold text-[#F5DEB3]">
                  {activePhoto.dateLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
