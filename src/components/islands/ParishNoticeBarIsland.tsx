import { useEffect, useState } from 'react';
import { getCharlotteDateIso } from '../../lib/liturgySeasons';
import {
  fetchActiveWebsiteSpotlights,
  fetchLiveSpecialNotices,
} from '../../lib/parishApi';
import {
  type ParsedParishNotice,
  parseParishNoticeText,
} from '../../lib/parishNotice';

interface Props {
  initialRawText: string;
  noticeTxtUrl: string;
  bulletinsHref: string;
}

export default function ParishNoticeBarIsland({
  initialRawText,
  noticeTxtUrl,
  bulletinsHref,
}: Props) {
  const [notice, setNotice] = useState<ParsedParishNotice | null>(() =>
    parseParishNoticeText(initialRawText)
  );

  useEffect(() => {
    let active = true;

    async function syncNotice() {
      // 1. Prioritize active time-bounded Website Spotlight ticker from the Parish App
      try {
        const spotlights = await fetchActiveWebsiteSpotlights();
        if (!active) return;
        const tickerSpotlight = spotlights.find(
          (s) => s.display_mode === 'ticker_only' || s.display_mode === 'banner_and_poster'
        );
        if (tickerSpotlight && tickerSpotlight.ticker_text) {
          setNotice({
            badge: (tickerSpotlight.category_badge || 'SPECIAL NOTICE').toUpperCase(),
            message: tickerSpotlight.ticker_text,
            href: bulletinsHref,
            linkLabel: 'Details →',
          });
          return;
        }
      } catch {
        // Continue to parish-notice.txt fallback
      }

      const todayIso = getCharlotteDateIso();
      let fromFile: ParsedParishNotice | null = null;

      try {
        const res = await fetch(noticeTxtUrl, { cache: 'no-cache' });
        if (res.ok) {
          const txt = await res.text();
          fromFile = parseParishNoticeText(txt, todayIso);
        } else {
          fromFile = parseParishNoticeText(initialRawText, todayIso);
        }
      } catch {
        fromFile = parseParishNoticeText(initialRawText, todayIso);
      }

      if (!active) return;

      if (fromFile) {
        setNotice(fromFile);
        return;
      }

      // When parish-notice.txt is empty/expired, automatically surface any Pinned Special Notice from the Parish App
      const liveRes = await fetchLiveSpecialNotices(3);
      if (!active) return;

      const pinned = liveRes.notices.find((n) => n.is_pinned);
      if (pinned) {
        const summary = pinned.event_date_label
          ? `${pinned.title} — ${pinned.event_date_label}`
          : pinned.title;
        setNotice({
          badge: (pinned.category_badge || 'PARISH NOTICE').toUpperCase(),
          message: summary,
          href: bulletinsHref,
          linkLabel: 'Details →',
        });
      } else {
        setNotice(null);
      }
    }

    syncNotice();
    return () => {
      active = false;
    };
  }, [initialRawText, noticeTxtUrl, bulletinsHref]);

  if (!notice) {
    return null;
  }

  return (
    <section
      id="parish-notice-bar"
      aria-label="Important Parish Notice"
      className="border-b border-[#C49A45]/40 bg-[#0F2342] text-white shadow-xs"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
          <span className="inline-flex shrink-0 items-center rounded-full border border-white/25 bg-white/12 px-3.5 py-1 text-xs font-extrabold tracking-[0.08em] uppercase text-[#F3D382]">
            {notice.badge}
          </span>
          <p className="tabular-times text-sm font-semibold leading-snug text-white sm:text-base">
            {notice.message}
          </p>
        </div>

        <a
          href={notice.href || bulletinsHref}
          className="shrink-0 text-xs font-bold tracking-wide text-[#F3D382] underline-offset-4 transition hover:text-white hover:underline"
        >
          {notice.linkLabel || 'View Bulletins →'}
        </a>
      </div>
    </section>
  );
}
