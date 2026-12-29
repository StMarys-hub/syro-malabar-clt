import { useEffect, useState } from 'react';
import { fetchActiveWebsiteSpotlights } from '../../lib/parishApi';

interface Props {
  bulletinsHref: string;
}

interface SpotlightBanner {
  badge: string;
  message: string;
  href: string;
  linkLabel: string;
}

export default function ParishNoticeBarIsland({ bulletinsHref }: Props) {
  const [notice, setNotice] = useState<SpotlightBanner | null>(null);

  useEffect(() => {
    let active = true;

    async function syncNotice() {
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
        } else {
          setNotice(null);
        }
      } catch {
        if (active) setNotice(null);
      }
    }

    syncNotice();
    return () => {
      active = false;
    };
  }, [bulletinsHref]);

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
