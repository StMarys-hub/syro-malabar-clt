import { type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronUp,
  Expand,
  ExternalLink,
  FileText,
  MapPin,
  Pin,
  Radio,
} from 'lucide-react';
import { FALLBACK_WEEKLY_BULLETIN, SOCIAL_LINKS } from '../../data/parishContent';
import {
  fetchActiveWebsiteSpotlights,
  fetchLiveBulletins,
  fetchLiveSpecialNotices,
} from '../../lib/parishApi';
import { sanitizeActionUrl } from '../../lib/sanitize';
import type {
  AnnouncementCard,
  DataSourceStatus,
  SpecialNotice,
  WeeklyBulletin,
} from '../../types/parish';
import MediaLightbox, { isImageFlyer, type LightboxMediaItem } from './MediaLightbox';

interface Props {
  mode: 'home' | 'full';
  bulletinsHref?: string;
}

function priorityWeight(priority?: string | null): number {
  if (priority === 'urgent') return 3;
  if (priority === 'important') return 2;
  return 1;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  // Safely tokenize **bold**, *italic*, and bare https:// URLs without innerHTML
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|https:\/\/[^\s),]+)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-[#1E3A5F]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('https://')) {
      const safeHref = sanitizeActionUrl(token);
      if (safeHref) {
        parts.push(
          <a
            key={`a-${keyIdx++}`}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#235789] underline underline-offset-2 hover:text-[#1E3A5F] break-all"
          >
            {token}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function renderReadableParagraphs(text: string) {
  const rawLines = text.split(/\r?\n/);
  const blocks: Array<
    | { type: 'paragraph'; lines: string[] }
    | { type: 'ul'; items: string[] }
    | { type: 'ol'; items: string[] }
  > = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line) {
      blocks.push({ type: 'paragraph', lines: [] });
      continue;
    }

    const ulMatch = line.match(/^(?:[-•*])\s+(.+)$/);
    const olMatch = line.match(/^\d+[.)]\s+(.+)$/);

    if (ulMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'ul') {
        last.items.push(ulMatch[1]);
      } else {
        blocks.push({ type: 'ul', items: [ulMatch[1]] });
      }
    } else if (olMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'ol') {
        last.items.push(olMatch[1]);
      } else {
        blocks.push({ type: 'ol', items: [olMatch[1]] });
      }
    } else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'paragraph' && last.lines.length > 0) {
        last.lines.push(line);
      } else {
        blocks.push({ type: 'paragraph', lines: [line] });
      }
    }
  }

  const nonEmpty = blocks.filter(
    (b) => (b.type === 'paragraph' ? b.lines.length > 0 : b.items.length > 0)
  );

  return (
    <div className="space-y-3 text-[15.5px] leading-[1.75] text-[#1E293B] sm:text-base">
      {nonEmpty.map((blk, idx) => {
        if (blk.type === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-5 list-disc marker:text-[#C49A45]">
              {blk.items.map((item, j) => (
                <li key={j}>{renderInlineMarkdown(item)}</li>
              ))}
            </ul>
          );
        }
        if (blk.type === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 pl-5 list-decimal marker:font-bold marker:text-[#7A5616]">
              {blk.items.map((item, j) => (
                <li key={j}>{renderInlineMarkdown(item)}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx}>
            {blk.lines.map((ln, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {renderInlineMarkdown(ln)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export default function LiveBulletinIsland({ mode, bulletinsHref }: Props) {
  const [bulletins, setBulletins] = useState<WeeklyBulletin[]>([FALLBACK_WEEKLY_BULLETIN]);
  const [notices, setNotices] = useState<SpecialNotice[]>([]);
  const [source, setSource] = useState<DataSourceStatus>('fallback');
  const [selectedBulletinIdx, setSelectedBulletinIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [expandedNoticeIds, setExpandedNoticeIds] = useState<Record<string, boolean>>({});
  const [lightboxFlyer, setLightboxFlyer] = useState<LightboxMediaItem | null>(null);

  function toggleNoticeExpanded(id: string) {
    setExpandedNoticeIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function openNoticeFlyerLightbox(notice: SpecialNotice) {
    if (!notice.flyer_url) return;
    setLightboxFlyer({
      src: notice.flyer_url,
      alt: `${notice.title} flyer`,
      title: notice.title,
      category: notice.category_badge || 'Parish Notice',
      caption: notice.summary_preview && notice.summary_preview !== notice.title
        ? notice.summary_preview
        : undefined,
      metaPrimary: notice.event_date_label || undefined,
      metaSecondary: notice.location_label || undefined,
      openOriginalUrl: notice.flyer_url,
    });
  }

  useEffect(() => {
    let active = true;
    const spotlightPromise =
      mode === 'home' ? fetchActiveWebsiteSpotlights() : Promise.resolve([]);

    Promise.all([
      fetchLiveBulletins(4),
      fetchLiveSpecialNotices(mode === 'home' ? 5 : 4),
      spotlightPromise,
    ]).then(([bRes, nRes, spotlights]) => {
      if (!active) return;

      let displayNotices = nRes.notices;
      if (mode === 'home') {
        const featuredSpotlight = spotlights.find(
          (n) =>
            (n.display_mode === 'poster_spotlight' || n.display_mode === 'banner_and_poster') &&
            isImageFlyer(n.flyer_url, n.flyer_mime_type)
        );
        if (featuredSpotlight) {
          displayNotices = displayNotices.filter((n) => n.id !== featuredSpotlight.id);
        }
      }

      setBulletins(bRes.bulletins);
      setNotices(displayNotices);
      setSource(bRes.source === 'live' || nRes.source === 'live' ? 'live' : bRes.source);
    });
    return () => {
      active = false;
    };
  }, [mode]);

  const currentBulletin =
    bulletins[selectedBulletinIdx] ?? bulletins[0] ?? FALLBACK_WEEKLY_BULLETIN;

  const sortedAnnouncements: AnnouncementCard[] = useMemo(() => {
    return [...(currentBulletin.announcements ?? [])].sort((a, b) => {
      const diff = priorityWeight(b.priority) - priorityWeight(a.priority);
      return diff !== 0 ? diff : (a.order ?? 0) - (b.order ?? 0);
    });
  }, [currentBulletin]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const a of sortedAnnouncements) {
      if (a.category) set.add(a.category);
    }
    return Array.from(set);
  }, [sortedAnnouncements]);

  const filteredAnnouncements = useMemo(() => {
    const list =
      activeCategory === 'All'
        ? sortedAnnouncements
        : sortedAnnouncements.filter((a) => a.category === activeCategory);
    return mode === 'home' ? list.slice(0, 3) : list;
  }, [sortedAnnouncements, activeCategory, mode]);

  return (
    <div className="space-y-8">
      {/* Pinned / Special Vicar Notices */}
      {notices.length > 0 && (
        <div className="space-y-4" aria-label="Special Messages from Our Parish Vicar">
          {mode === 'home' && (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
                Special Messages &amp; Updates from Our Parish Vicar
              </p>
              {bulletinsHref && (
                <a
                  href={bulletinsHref}
                  className="text-xs font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
                >
                  View All Notices &amp; Bulletins →
                </a>
              )}
            </div>
          )}

          {notices.slice(0, mode === 'home' ? 2 : 4).map((notice) => {
            const isExpanded = mode === 'full' || Boolean(expandedNoticeIds[notice.id]);
            const fullText = notice.raw_message || notice.summary_preview;
            const previewText = notice.summary_preview || fullText;
            const hasMoreText =
              mode === 'home' &&
              Boolean(fullText) &&
              (fullText.length > previewText.length + 12 || previewText.endsWith('...'));
            const hasImageFlyer = isImageFlyer(notice.flyer_url, notice.flyer_mime_type);

            return (
              <article
                key={notice.id}
                className="rounded-2xl border border-[#C49A45]/55 border-l-4 border-l-[#8C1D2C] bg-gradient-to-br from-[#FFFDF7] via-[#FFFBF0] to-[#FEF9E7]/85 p-5 shadow-[0_8px_24px_-12px_rgba(19,41,75,0.10)] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8C1D2C] px-3 py-0.5 text-xs font-bold text-white">
                      <Pin className="h-3 w-3" aria-hidden="true" />
                      <span>{notice.category_badge}</span>
                    </span>
                    <span className="text-xs font-semibold text-[#7A5616]">
                      From {notice.sign_off || 'Fr. Rajeev Valiyaveettil'}
                    </span>
                  </div>
                  {notice.event_date_label && (
                    <span className="text-xs font-bold text-[#7A5616]">
                      {notice.event_date_label}
                    </span>
                  )}
                </div>

                <div
                  className={
                    hasImageFlyer
                      ? 'mt-2.5 grid grid-cols-1 gap-5 md:grid-cols-[1fr_188px] md:items-start lg:grid-cols-[1fr_210px]'
                      : 'mt-2.5'
                  }
                >
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#1E3A5F] sm:text-2xl">
                      {notice.title}
                    </h3>

                    <div className="mt-2">
                      {renderReadableParagraphs(isExpanded ? fullText : previewText)}
                    </div>
                  </div>

                  {hasImageFlyer && notice.flyer_url && (
                    <button
                      type="button"
                      onClick={() => openNoticeFlyerLightbox(notice)}
                      aria-label={`View ${notice.title} flyer`}
                      className="group relative mx-auto w-full max-w-[230px] cursor-zoom-in overflow-hidden rounded-xl border border-[#E3DCD2] bg-white p-1.5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#C49A45] hover:shadow-md md:mx-0 md:max-w-none"
                    >
                      <div className="relative overflow-hidden rounded-lg bg-[#F2ECE3]">
                        <img
                          src={notice.flyer_url}
                          alt={`${notice.title} flyer preview`}
                          loading="lazy"
                          className="aspect-[4/5] max-h-[250px] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                        />
                        <span
                          className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#13294B]/88 px-2.5 py-1 text-[11px] font-bold text-[#F5DEB3] backdrop-blur-xs transition group-hover:bg-[#13294B] group-hover:text-white"
                          aria-hidden="true"
                        >
                          <Expand className="h-3 w-3" />
                          <span>Enlarge</span>
                        </span>
                      </div>
                    </button>
                  )}
                </div>

                {/* Action Row: Expandable Full Message Toggle + Flyer / Links */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#C49A45]/30 pt-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {hasMoreText && (
                      <button
                        type="button"
                        onClick={() => toggleNoticeExpanded(notice.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/25 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1E3A5F] transition hover:bg-[#EEF3F8]"
                      >
                        <span>{isExpanded ? 'Show Less' : 'Read Full Message'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}

                    {notice.flyer_url &&
                      (hasImageFlyer ? (
                        <button
                          type="button"
                          onClick={() => openNoticeFlyerLightbox(notice)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#13294B]"
                        >
                          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Flyer</span>
                        </button>
                      ) : (
                        <a
                          href={notice.flyer_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#13294B]"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open PDF Flyer</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))}

                    {notice.external_links.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1E3A5F] hover:bg-[#EEF3F8]"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>

                  {mode === 'home' && bulletinsHref && (
                    <a
                      href={bulletinsHref}
                      className="text-xs font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
                    >
                      Open in Bulletins →
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Header & Archive Week Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
              Parish Bulletin &amp; Announcements
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3F8] px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
              <Radio className="h-3 w-3 text-[#1E6B43]" aria-hidden="true" />
              <span>
                {source === 'live'
                  ? 'Live from Parish App'
                  : source === 'cache'
                    ? 'Cached Bulletin'
                    : 'Parish Bulletin'}
              </span>
            </span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#1E3A5F] sm:text-3xl">
            {currentBulletin.title}
          </h2>
          <p className="mt-0.5 text-sm font-medium text-[#475569]">
            {currentBulletin.greeting}
          </p>
        </div>

        {mode === 'full' && bulletins.length > 1 && (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bulletin week archive">
            {bulletins.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                role="tab"
                aria-selected={idx === selectedBulletinIdx}
                onClick={() => {
                  setSelectedBulletinIdx(idx);
                  setActiveCategory('All');
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  idx === selectedBulletinIdx
                    ? 'bg-[#1E3A5F] text-white'
                    : 'border border-[#E3DCD2] bg-white text-[#1E3A5F] hover:bg-[#EEF3F8]'
                }`}
              >
                {idx === 0 ? `Current (${b.week_start})` : `Week of ${b.week_start}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter announcements by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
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

      {/* 1. Announcement Note Tiles FIRST (Spacious 2-Column Layout in Full Mode for High Readability) */}
      <div
        className={
          mode === 'full'
            ? 'grid gap-6 lg:grid-cols-2'
            : 'grid gap-6 md:grid-cols-3'
        }
      >
        {filteredAnnouncements.map((card) => {
          const isUrgent = card.priority === 'urgent';
          const isImportant = card.priority === 'important';
          const topBorderClass = isUrgent
            ? 'border-t-4 border-t-[#8C1D2C]'
            : isImportant
              ? 'border-t-4 border-t-[#C49A45]'
              : 'border-t-4 border-t-[#1E3A5F]';

          return (
            <article
              key={card.id}
              className={`sanctuary-card flex flex-col justify-between p-6 sm:p-7 ${topBorderClass}`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-bold text-[#1E3A5F]">
                    {card.category}
                  </span>
                  {isUrgent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDEDEC] px-3 py-1 text-xs font-bold text-[#8C1D2C]">
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      Urgent
                    </span>
                  )}
                  {isImportant && (
                    <span className="rounded-full bg-[#FEF9E7] px-3 py-1 text-xs font-bold text-[#7A5616] ring-1 ring-[#C49A45]/40">
                      Important
                    </span>
                  )}
                </div>

                <h3 className="mt-3.5 font-serif text-xl font-bold leading-snug text-[#1E3A5F] sm:text-2xl">
                  {card.title}
                </h3>

                {(card.dateTimeLabel || card.locationLabel) && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-bold">
                    {card.dateTimeLabel && (
                      <p className="flex items-center gap-2 text-[#7A5616]">
                        <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{card.dateTimeLabel}</span>
                      </p>
                    )}
                    {card.locationLabel && (
                      <p className="flex items-center gap-2 text-[#475569]">
                        <MapPin className="h-4 w-4 shrink-0 text-[#1E3A5F]" aria-hidden="true" />
                        <span>{card.locationLabel}</span>
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4">{renderReadableParagraphs(card.body)}</div>
              </div>

              {card.actions && card.actions.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#E3DCD2] pt-4">
                  {card.actions.map((act) => (
                    <a
                      key={act.url}
                      href={act.url}
                      target={act.url.startsWith('https://') ? '_blank' : undefined}
                      rel={act.url.startsWith('https://') ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#13294B]"
                    >
                      <span>{act.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* 2. Full Mode: This Week's Liturgical Daily Schedule (Moved BELOW Announcements) */}
      {mode === 'full' && currentBulletin.daily_schedule.length > 0 && (
        <section className="sanctuary-card p-6 sm:p-7" aria-label="This week's liturgical services">
          <p className="text-xs font-extrabold tracking-[0.14em] uppercase text-[#7A5616]">
            Weekly Service Calendar
          </p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-[#1E3A5F]">
            This Week&apos;s Liturgical Schedule ({currentBulletin.week_start} –{' '}
            {currentBulletin.week_end})
          </h3>
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {currentBulletin.daily_schedule.map((day) => (
              <div
                key={`${day.date}-${day.dayLabel}`}
                className="rounded-xl border border-[#E3DCD2] bg-[#FAF8F5] p-4"
              >
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#7A5616]">
                  {day.dayLabel}
                </p>
                {day.feastNote && (
                  <p className="mt-0.5 text-xs font-semibold text-[#1E3A5F]">{day.feastNote}</p>
                )}
                {day.items.length > 0 ? (
                  <ul className="tabular-times mt-2.5 space-y-1.5 text-sm">
                    {day.items.map((it, idx) => (
                      <li key={idx} className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[#1E293B]">{it.title}</span>
                        <span className="shrink-0 font-bold text-[#8C1D2C]">{it.time}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs italic text-[#475569]">
                    No scheduled liturgical services
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer CTA or Pastoral Sign-off */}
      {mode === 'home' && bulletinsHref ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <a
            href={bulletinsHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#1E3A5F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#13294B]"
          >
            <span>Read Full Weekly Bulletin &amp; Archive →</span>
          </a>
          <a
            href={SOCIAL_LINKS.parishApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#235789] hover:text-[#1E3A5F] hover:underline"
          >
            <span>Get Instant Push Alerts in Parish App</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      ) : (
        <div className="sanctuary-card flex flex-col justify-between gap-4 bg-[#F2ECE3]/60 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm italic text-[#475569]">{currentBulletin.sign_off.closing}</p>
            <p className="font-serif text-xl font-bold text-[#1E3A5F]">
              {currentBulletin.sign_off.name}
            </p>
            <p className="text-xs font-semibold text-[#475569]">
              {currentBulletin.sign_off.title}
            </p>
          </div>
          <a
            href={SOCIAL_LINKS.parishApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E3A5F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#13294B]"
          >
            <span>Open in St. Mary&apos;s Parish App</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}
      {/* Gallery-Style Lightbox for Announcement Flyer Images */}
      <MediaLightbox
        items={lightboxFlyer ? [lightboxFlyer] : []}
        activeIndex={lightboxFlyer ? 0 : null}
        onClose={() => setLightboxFlyer(null)}
      />
    </div>
  );
}
