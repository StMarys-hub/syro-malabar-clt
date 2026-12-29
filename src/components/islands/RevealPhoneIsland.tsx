import { useState } from 'react';
import { Phone } from 'lucide-react';

interface RevealPhoneIslandProps {
  /** Split digits passed as non-contiguous parts so automated HTML scrapers do not harvest a raw tel: link. */
  label?: string;
  compact?: boolean;
}

// Encoded parts of the Vicar's urgent pastoral care number (never rendered as raw static tel: HTML)
const PHONE_PARTS = ['ODEz', 'MzE4', 'MjE4Ng=='] as const;

function decodePastoralNumber(): { display: string; telHref: string } {
  try {
    const [a, b, c] = PHONE_PARTS.map((p) => atob(p));
    return {
      display: `(${a}) ${b}-${c}`,
      telHref: `tel:+1${a}${b}${c}`,
    };
  } catch {
    return { display: '', telHref: '' };
  }
}

export default function RevealPhoneIsland({
  label = 'Tap to Reveal — Urgent Pastoral Care / Sick Calls',
  compact = false,
}: RevealPhoneIslandProps) {
  const [revealed, setRevealed] = useState(false);

  if (revealed) {
    const { display, telHref } = decodePastoralNumber();
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <a
          href={telHref}
          className="tabular-times inline-flex items-center gap-1.5 rounded-lg bg-[#EEF3F8] px-3 py-1.5 text-sm font-extrabold text-[#1E3A5F] ring-1 ring-[#1E3A5F]/20 hover:bg-[#1E3A5F] hover:text-white"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{display}</span>
        </a>
        {!compact && (
          <span className="text-xs text-[#475569]">
            For sick calls, hospital visits &amp; urgent pastoral care
          </span>
        )}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className={
        compact
          ? 'inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/30 bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#1E3A5F] transition hover:bg-[#EEF3F8]'
          : 'inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#1E3A5F]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#1E3A5F] shadow-2xs transition hover:bg-[#EEF3F8]'
      }
    >
      <Phone className="h-3.5 w-3.5 shrink-0 text-[#7A5616]" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
