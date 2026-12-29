import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import type { ParishGalleryItem } from '../../data/parishContent';
import { fetchLiveGalleryState } from '../../lib/parishApi';
import MediaLightbox, { type LightboxMediaItem } from './MediaLightbox';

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
  const [livePhotos, setLivePhotos] = useState<ParishGalleryItem[]>([]);
  const [hiddenStaticIds, setHiddenStaticIds] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchLiveGalleryState().then((state) => {
      if (!active) return;
      if (state.photos.length > 0) setLivePhotos(state.photos);
      if (state.hiddenStaticIds.length > 0) setHiddenStaticIds(state.hiddenStaticIds);
    });
    return () => {
      active = false;
    };
  }, []);

  const mergedItems = useMemo(() => {
    const hiddenSet = new Set(hiddenStaticIds);
    const visibleStatic = items.filter((it) => !hiddenSet.has(it.id));
    return [...livePhotos, ...visibleStatic];
  }, [items, livePhotos, hiddenStaticIds]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const item of mergedItems) {
      set.add(item.category);
    }
    return Array.from(set);
  }, [mergedItems]);

  const filtered = useMemo(() => {
    if (compact || activeCategory === 'All') return mergedItems;
    return mergedItems.filter((it) => it.category === activeCategory);
  }, [mergedItems, activeCategory, compact]);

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

  const lightboxItems: LightboxMediaItem[] = useMemo(
    () =>
      filtered.map((item) => ({
        src: item.src,
        alt: item.alt,
        title: item.title,
        category: item.category,
        caption: item.caption,
        metaPrimary: item.dateLabel,
      })),
    [filtered]
  );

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
              <span>View All {mergedItems.length || totalCount || items.length} Parish Photos →</span>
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

      {/* Accessible Unified Sanctuary Lightbox Modal */}
      <MediaLightbox
        items={lightboxItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(nextIdx) => setLightboxIdx(nextIdx)}
      />
    </div>
  );
}
