import { useEffect, useState } from 'react';
import { fetchLiveSiteOverrides } from '../../lib/parishApi';

interface SiteOverrideTextIslandProps {
  slotKey: string;
  fallbackText: string;
  className?: string;
}

/**
 * Displays verified build-time text immediately (zero CLS, full SEO) and overlays
 * any plain-text correction published by the Vicar / Trustees in the Parish App.
 */
export default function SiteOverrideTextIsland({
  slotKey,
  fallbackText,
  className = '',
}: SiteOverrideTextIslandProps) {
  const [text, setText] = useState(fallbackText);

  useEffect(() => {
    let active = true;
    fetchLiveSiteOverrides().then((overrides) => {
      if (active && overrides[slotKey]) {
        setText(overrides[slotKey]);
      }
    });
    return () => {
      active = false;
    };
  }, [slotKey]);

  return <span className={className}>{text}</span>;
}
