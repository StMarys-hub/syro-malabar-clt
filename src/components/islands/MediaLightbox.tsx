import { useEffect, useId, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';

export interface LightboxMediaItem {
  src: string;
  alt: string;
  title: string;
  category?: string;
  caption?: string;
  metaPrimary?: string;
  metaSecondary?: string;
  openOriginalUrl?: string;
}

interface MediaLightboxProps {
  items: readonly LightboxMediaItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate?: (nextIndex: number) => void;
}

export function isImageFlyer(url?: string | null, mimeType?: string | null): boolean {
  if (!url) return false;
  if (mimeType) return mimeType.toLowerCase().startsWith('image/');
  const cleanPath = url.split(/[?#]/)[0].toLowerCase();
  if (cleanPath.endsWith('.pdf')) return false;
  return /\.(png|jpe?g|webp|gif|avif)$/.test(cleanPath);
}

export default function MediaLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: MediaLightboxProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const activeItem = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1 && Boolean(onNavigate);

  // Lock body scroll & manage focus restoration
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move keyboard focus into the dialog close control
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  // Keyboard navigation (Escape, ArrowLeft/Right, Tab focus trap)
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (hasMultiple && onNavigate && activeIndex !== null) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          onNavigate((activeIndex + 1) % items.length);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onNavigate((activeIndex - 1 + items.length) % items.length);
          return;
        }
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, hasMultiple, items.length, onClose, onNavigate]);

  if (!activeItem || activeIndex === null) {
    return null;
  }

  const showFooter = Boolean(
    activeItem.caption ||
      activeItem.metaPrimary ||
      activeItem.metaSecondary ||
      activeItem.openOriginalUrl
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#091527]/92 p-3 backdrop-blur-md motion-safe:animate-[fadeIn_160ms_ease-out] sm:p-5"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 border-t-2 border-t-[#C49A45]/80 bg-[#0F2342] text-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.65)] motion-safe:animate-[scaleIn_180ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#13294B]/80 px-4 py-3 sm:px-6 sm:py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {activeItem.category && (
                <span className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#F3D382]">
                  {activeItem.category}
                </span>
              )}
              {hasMultiple && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-200">
                  {activeIndex + 1} / {items.length}
                </span>
              )}
            </div>
            <h3
              id={titleId}
              className="mt-0.5 line-clamp-2 font-serif text-lg font-bold leading-tight text-white sm:text-2xl"
            >
              {activeItem.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeItem.openOriginalUrl && (
              <a
                href={activeItem.openOriginalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20 focus-visible:outline-[#F3D382] sm:inline-flex"
              >
                <span>Open Original</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-[#F3D382]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Media Stage */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#071120]/80 p-2 sm:p-4">
          <img
            src={activeItem.src}
            alt={activeItem.alt}
            className="max-h-[74vh] w-auto max-w-full rounded-lg object-contain shadow-lg sm:max-h-[78vh]"
          />

          {hasMultiple && onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous photo"
                className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#13294B]/90 text-white ring-1 ring-[#C49A45]/40 backdrop-blur-xs transition hover:bg-[#1E3A5F] focus-visible:outline-[#F3D382]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % items.length)}
                aria-label="Next photo"
                className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#13294B]/90 text-white ring-1 ring-[#C49A45]/40 backdrop-blur-xs transition hover:bg-[#1E3A5F] focus-visible:outline-[#F3D382]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Footer Bar */}
        {showFooter && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 bg-[#13294B]/70 px-4 py-3 text-xs text-slate-200 sm:px-6 sm:text-sm">
            <div className="max-w-3xl leading-relaxed">
              {activeItem.caption && <p>{activeItem.caption}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeItem.metaPrimary && (
                <span className="font-bold text-[#F3D382]">{activeItem.metaPrimary}</span>
              )}
              {activeItem.metaSecondary && (
                <span className="font-medium text-slate-300">{activeItem.metaSecondary}</span>
              )}
              {activeItem.openOriginalUrl && (
                <a
                  href={activeItem.openOriginalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#F3D382] underline underline-offset-2 hover:text-white focus-visible:outline-[#F3D382] sm:hidden"
                >
                  <span>Open Original</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
