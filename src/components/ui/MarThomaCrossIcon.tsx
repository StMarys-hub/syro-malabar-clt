interface Props {
  className?: string;
}

/**
 * Authentic Mar Thoma Sliba (Saint Thomas Cross) React SVG Icon.
 * Replaces generic icons inside liturgical season & feast badges.
 */
export default function MarThomaCrossIcon({ className = 'h-3.5 w-3.5' }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 4C29.5 7 26.5 8.5 23 8.5C26 10.5 28.5 11 32 13.5C35.5 11 38 10.5 41 8.5C37.5 8.5 34.5 7 32 4Z"
        fill="currentColor"
      />
      <path
        d="M32 15V47M16 28H48"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="14.5" r="3" fill="currentColor" />
      <circle cx="15.5" cy="28" r="3" fill="currentColor" />
      <circle cx="48.5" cy="28" r="3" fill="currentColor" />
      <path
        d="M32 47C27 47 22 49.5 19.5 53C24 53.5 28.5 52.5 32 50.5C35.5 52.5 40 53.5 44.5 53C42 49.5 37 47 32 47Z"
        fill="currentColor"
      />
      <rect x="21" y="55" width="22" height="3.2" rx="1.5" fill="currentColor" />
    </svg>
  );
}
