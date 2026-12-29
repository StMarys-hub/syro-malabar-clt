import {
  FALLBACK_REGULAR_SCHEDULES,
  FALLBACK_WEEKLY_BULLETIN,
  type ParishGalleryItem,
} from '../data/parishContent';
import type {
  AnnouncementCard,
  DataSourceStatus,
  MinistryUpdate,
  RegularScheduleItem,
  SpecialNotice,
  SpecialNoticeLink,
  WebsiteDisplayMode,
  WebsiteSpotlightNotice,
  WeeklyBulletin,
} from '../types/parish';
import { sanitizeActionUrl, sanitizePlainText } from './sanitize';
import { isSupabaseConfigured, supabaseRestGet } from './supabase';

const CACHE_KEYS = {
  bulletins: 'syro_clt_cache_bulletins_v1',
  schedules: 'syro_clt_cache_schedules_v1',
  notices: 'syro_clt_cache_notices_v1',
  ministries: 'syro_clt_cache_ministries_v1',
} as const;

function readLocalCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalCache<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

function sanitizeAnnouncement(card: AnnouncementCard): AnnouncementCard {
  const safeActions = (card.actions ?? [])
    .map((act) => {
      const safeUrl = sanitizeActionUrl(act.url);
      if (!safeUrl) return null;
      return {
        label: sanitizePlainText(act.label, 80) || 'Open Link',
        kind: act.kind,
        url: safeUrl,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    id: sanitizePlainText(card.id, 80),
    order: typeof card.order === 'number' ? card.order : 0,
    title: sanitizePlainText(card.title, 200),
    priority:
      card.priority === 'urgent' || card.priority === 'important'
        ? card.priority
        : 'normal',
    category: sanitizePlainText(card.category, 80) || 'General & Parish',
    dateTimeLabel: card.dateTimeLabel ? sanitizePlainText(card.dateTimeLabel, 140) : null,
    locationLabel: card.locationLabel ? sanitizePlainText(card.locationLabel, 160) : null,
    body: sanitizePlainText(card.body, 3000),
    actions: safeActions,
  };
}

function sanitizeBulletin(raw: WeeklyBulletin): WeeklyBulletin {
  return {
    ...raw,
    id: sanitizePlainText(raw.id, 80),
    week_start: sanitizePlainText(raw.week_start, 20),
    week_end: sanitizePlainText(raw.week_end, 20),
    title: sanitizePlainText(raw.title, 200),
    subtitle: sanitizePlainText(raw.subtitle, 240),
    greeting: sanitizePlainText(raw.greeting, 300),
    intro_text: raw.intro_text ? sanitizePlainText(raw.intro_text, 1500) : null,
    daily_schedule: Array.isArray(raw.daily_schedule)
      ? raw.daily_schedule.map((d) => ({
          date: sanitizePlainText(d.date, 20),
          dayLabel: sanitizePlainText(d.dayLabel, 80),
          feastNote: d.feastNote ? sanitizePlainText(d.feastNote, 200) : null,
          items: Array.isArray(d.items)
            ? d.items.map((it) => ({
                time: sanitizePlainText(it.time, 40),
                title: sanitizePlainText(it.title, 200),
                celebrant: it.celebrant ? sanitizePlainText(it.celebrant, 120) : null,
              }))
            : [],
        }))
      : [],
    announcements: Array.isArray(raw.announcements)
      ? raw.announcements.map(sanitizeAnnouncement)
      : [],
    sign_off: {
      closing: sanitizePlainText(raw.sign_off?.closing ?? 'With Prayers,', 100),
      name: sanitizePlainText(raw.sign_off?.name ?? 'Fr. Rajeev Valiyaveettil', 120),
      title: sanitizePlainText(
        raw.sign_off?.title ?? "Parish Vicar, St. Mary's Syro-Malabar Catholic Church",
        160
      ),
      email: sanitizePlainText(raw.sign_off?.email ?? 'vicar@stmarysyroclt.org', 120),
      website: sanitizePlainText(raw.sign_off?.website ?? 'https://stmarysyroclt.org', 120),
    },
  };
}

export async function fetchLiveBulletins(limit = 4): Promise<{
  bulletins: WeeklyBulletin[];
  source: DataSourceStatus;
}> {
  if (!isSupabaseConfigured) {
    return { bulletins: [FALLBACK_WEEKLY_BULLETIN], source: 'fallback' };
  }

  const selectCols =
    'id,week_start,week_end,title,subtitle,greeting,intro_text,daily_schedule,announcements,sign_off,status,published_at,scheduled_publish_at,updated_at';

  try {
    let data: WeeklyBulletin[] | null = null;
    try {
      // Prefer least-privilege public view (omits collection_summary & updated_by UUIDs)
      data = await supabaseRestGet<WeeklyBulletin>('public_website_bulletins', {
        select: selectCols,
        limit: String(limit + 2),
      });
    } catch {
      // Graceful fallback before migration 20261230_security_hardening.sql is applied
      data = await supabaseRestGet<WeeklyBulletin>('weekly_bulletins', {
        select: selectCols,
        status: 'eq.published',
        order: 'week_start.desc',
        limit: String(limit + 2),
      });
    }

    const nowMs = Date.now();
    const rows = ((data ?? []) as WeeklyBulletin[])
      .filter((b) => !b.scheduled_publish_at || Date.parse(b.scheduled_publish_at) <= nowMs)
      .slice(0, limit)
      .map(sanitizeBulletin);

    if (rows.length > 0) {
      writeLocalCache(CACHE_KEYS.bulletins, rows);
      return { bulletins: rows, source: 'live' };
    }

    return { bulletins: [FALLBACK_WEEKLY_BULLETIN], source: 'fallback' };
  } catch {
    const cached = readLocalCache<WeeklyBulletin[]>(CACHE_KEYS.bulletins);
    if (cached && cached.length > 0) {
      return { bulletins: cached.slice(0, limit), source: 'cache' };
    }
    return { bulletins: [FALLBACK_WEEKLY_BULLETIN], source: 'fallback' };
  }
}

export async function fetchLiveRegularSchedules(): Promise<{
  schedules: RegularScheduleItem[];
  source: DataSourceStatus;
}> {
  if (!isSupabaseConfigured) {
    return { schedules: FALLBACK_REGULAR_SCHEDULES, source: 'fallback' };
  }

  try {
    const data = await supabaseRestGet<RegularScheduleItem>('regular_schedules', {
      select: 'id,sort_order,group_name,day_label,time_label,title,location,notes,is_active',
      is_active: 'eq.true',
      order: 'sort_order.asc',
    });

    const rows = ((data ?? []) as RegularScheduleItem[]).map((item) => ({
      id: sanitizePlainText(item.id, 80),
      sort_order: typeof item.sort_order === 'number' ? item.sort_order : 0,
      group_name: sanitizePlainText(item.group_name, 120),
      day_label: sanitizePlainText(item.day_label, 80),
      time_label: sanitizePlainText(item.time_label, 80),
      title: sanitizePlainText(item.title, 200),
      location: item.location ? sanitizePlainText(item.location, 200) : null,
      notes: item.notes ? sanitizePlainText(item.notes, 300) : null,
      is_active: Boolean(item.is_active),
    }));

    if (rows.length > 0) {
      // Sunday 8:00 AM is strictly Holy Qurbana (Malayalam); filter out any stale "8:00 AM Adoration & Rosary" row from remote DB
      const filteredRows = rows.filter(
        (r) =>
          !(
            /sun/i.test(r.day_label) &&
            /8:00/i.test(r.time_label) &&
            /adoration|rosary/i.test(r.title) &&
            !/qurbana|mass/i.test(r.title)
          )
      );

      const hasSunday8amQurbana = filteredRows.some(
        (r) =>
          /sun/i.test(r.day_label) &&
          /8:00/i.test(r.time_label) &&
          /qurbana|mass/i.test(r.title)
      );

      const normalized = hasSunday8amQurbana
        ? filteredRows
        : [
            {
              id: 'verified-sun-8am-qurbana',
              sort_order: 1,
              group_name: filteredRows[0]?.group_name || 'Sunday Holy Qurbana',
              day_label: 'Sundays',
              time_label: '8:00 AM',
              title: 'Holy Qurbana (Malayalam)',
              location: 'Main Sanctuary — 715 E Arrowood Rd, Charlotte',
              notes: null,
              is_active: true,
            },
            ...filteredRows,
          ];
      writeLocalCache(CACHE_KEYS.schedules, normalized);
      return { schedules: normalized, source: 'live' };
    }

    return { schedules: FALLBACK_REGULAR_SCHEDULES, source: 'fallback' };
  } catch {
    const cached = readLocalCache<RegularScheduleItem[]>(CACHE_KEYS.schedules);
    if (cached && cached.length > 0) {
      return { schedules: cached, source: 'cache' };
    }
    return { schedules: FALLBACK_REGULAR_SCHEDULES, source: 'fallback' };
  }
}

export async function fetchLiveSpecialNotices(limit = 4): Promise<{
  notices: SpecialNotice[];
  source: DataSourceStatus;
}> {
  if (!isSupabaseConfigured) {
    return { notices: [], source: 'fallback' };
  }

  try {
    const data = await supabaseRestGet<Record<string, unknown>>('special_notices', {
      select:
        'id,title,category_badge,summary_preview,raw_message,structured_blocks,flyer_url,flyer_mime_type,sign_off,is_pinned,published_at',
      status: 'eq.published',
      order: 'is_pinned.desc,created_at.desc',
      limit: String(limit),
    });

    const rows: SpecialNotice[] = ((data ?? []) as Record<string, unknown>[]).map((raw) => {
      const blocks =
        raw.structured_blocks && typeof raw.structured_blocks === 'object'
          ? (raw.structured_blocks as Record<string, unknown>)
          : {};

      const rawLinks = [
        ...(Array.isArray(blocks.externalLinks) ? blocks.externalLinks : []),
        ...(Array.isArray(blocks.mediaLinks) ? blocks.mediaLinks : []),
      ] as Array<Record<string, unknown>>;

      const externalLinks: SpecialNoticeLink[] = rawLinks
        .map((lnk) => {
          const safe = sanitizeActionUrl(lnk.url);
          if (!safe) return null;
          return {
            label: sanitizePlainText(lnk.label, 80) || 'Open Link',
            url: safe,
          };
        })
        .filter((x): x is SpecialNoticeLink => x !== null);

      return {
        id: sanitizePlainText(raw.id, 80),
        title: sanitizePlainText(raw.title, 200),
        category_badge: sanitizePlainText(raw.category_badge, 60) || 'Vicar Note',
        summary_preview: sanitizePlainText(raw.summary_preview, 400),
        raw_message: sanitizePlainText(raw.raw_message, 3500),
        event_date_label: blocks.eventDateLabel
          ? sanitizePlainText(blocks.eventDateLabel, 140)
          : null,
        location_label: blocks.locationLabel
          ? sanitizePlainText(blocks.locationLabel, 160)
          : null,
        flyer_url: sanitizeActionUrl(raw.flyer_url),
        flyer_mime_type: raw.flyer_mime_type ? sanitizePlainText(raw.flyer_mime_type, 80) : null,
        external_links: externalLinks,
        sign_off: sanitizePlainText(raw.sign_off, 100) || 'Fr. Rajeev Valiyaveettil',
        is_pinned: Boolean(raw.is_pinned),
        published_at: sanitizePlainText(raw.published_at, 40),
      };
    });

    writeLocalCache(CACHE_KEYS.notices, rows);
    return { notices: rows, source: 'live' };
  } catch {
    const cached = readLocalCache<SpecialNotice[]>(CACHE_KEYS.notices);
    if (cached) {
      return { notices: cached.slice(0, limit), source: 'cache' };
    }
    return { notices: [], source: 'fallback' };
  }
}

function normalizeDisplayMode(raw: unknown): WebsiteDisplayMode {
  if (raw === 'ticker_only' || raw === 'poster_spotlight' || raw === 'banner_and_poster') {
    return raw;
  }
  return 'banner_and_poster';
}

function isSpotlightActiveNow(startsAt: string | null | undefined, expiresAt: string | null | undefined, nowMs: number): boolean {
  const endMs = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  if (!Number.isFinite(endMs) || nowMs >= endMs) return false;
  if (startsAt) {
    const startMs = Date.parse(startsAt);
    if (Number.isFinite(startMs) && nowMs < startMs) return false;
  }
  return true;
}

let spotlightInFlight: Promise<WebsiteSpotlightNotice[]> | null = null;
let spotlightMemo: { expiresAt: number; data: WebsiteSpotlightNotice[] } | null = null;
const SPOTLIGHT_DEDUPE_TTL_MS = 15_000;

/**
 * Fetches currently active, time-bounded Website Spotlight notices (ticker & featured poster).
 * Deduplicates simultaneous calls from ParishNoticeBarIsland, WebsiteSpotlightIsland, and
 * LiveBulletinIsland into a single PostgREST GET request.
 */
export async function fetchActiveWebsiteSpotlights(): Promise<WebsiteSpotlightNotice[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  const nowMs = Date.now();
  if (spotlightMemo && nowMs < spotlightMemo.expiresAt) {
    return spotlightMemo.data;
  }
  if (spotlightInFlight) {
    return spotlightInFlight;
  }

  spotlightInFlight = (async () => {
    // 1. Try dedicated server-filtered view `public_website_notices` first
    try {
      const viewRows = await supabaseRestGet<Record<string, unknown>>('public_website_notices', {
        select: '*',
        limit: '6',
      });

      const mapped = (viewRows ?? [])
        .map((raw): WebsiteSpotlightNotice | null => {
          const startsAt = raw.website_starts_at ? String(raw.website_starts_at) : null;
          const expiresAt = raw.website_expires_at ? String(raw.website_expires_at) : null;
          if (!isSpotlightActiveNow(startsAt, expiresAt, nowMs) || !expiresAt) return null;

          const title = sanitizePlainText(raw.title, 200);
          const eventDate = raw.event_date_label
            ? sanitizePlainText(raw.event_date_label, 140)
            : null;
          const rawTicker = sanitizePlainText(raw.ticker_text, 220);
          const tickerText = rawTicker || (eventDate ? `${title} — ${eventDate}` : title);

          return {
            id: sanitizePlainText(raw.id, 80),
            title,
            category_badge: sanitizePlainText(raw.category_badge, 60) || 'Special Notice',
            summary_preview: sanitizePlainText(raw.summary_preview, 400),
            description: sanitizePlainText(raw.description ?? raw.summary_preview, 1200),
            event_date_label: eventDate,
            location_label: raw.location_label ? sanitizePlainText(raw.location_label, 160) : null,
            flyer_url: sanitizeActionUrl(raw.flyer_url),
            flyer_mime_type: raw.flyer_mime_type
              ? sanitizePlainText(raw.flyer_mime_type, 80)
              : null,
            display_mode: normalizeDisplayMode(raw.website_display_mode),
            ticker_text: tickerText,
            starts_at: startsAt,
            expires_at: expiresAt,
            is_pinned: Boolean(raw.is_pinned),
            published_at: sanitizePlainText(raw.published_at, 40),
          };
        })
        .filter((x): x is WebsiteSpotlightNotice => x !== null);

      spotlightMemo = { expiresAt: Date.now() + SPOTLIGHT_DEDUPE_TTL_MS, data: mapped };
      return mapped;
    } catch {
      // Fall through to structured_blocks.websiteSpotlight compatibility path
    }

    // 2. Fallback: read `special_notices` and extract `structured_blocks.websiteSpotlight`
    try {
      const rows = await supabaseRestGet<Record<string, unknown>>('special_notices', {
        select:
          'id,title,category_badge,summary_preview,raw_message,structured_blocks,flyer_url,flyer_mime_type,is_pinned,published_at',
        status: 'eq.published',
        order: 'is_pinned.desc,created_at.desc',
        limit: '12',
      });

      const activeList: WebsiteSpotlightNotice[] = [];
      for (const raw of rows ?? []) {
        const blocks =
          raw.structured_blocks && typeof raw.structured_blocks === 'object'
            ? (raw.structured_blocks as Record<string, unknown>)
            : {};
        const cfg =
          blocks.websiteSpotlight && typeof blocks.websiteSpotlight === 'object'
            ? (blocks.websiteSpotlight as Record<string, unknown>)
            : null;
        if (!cfg || !cfg.enabled) continue;

        const startsAt = cfg.startsAt ? String(cfg.startsAt) : null;
        const expiresAt = cfg.expiresAt ? String(cfg.expiresAt) : null;
        if (!isSpotlightActiveNow(startsAt, expiresAt, nowMs) || !expiresAt) continue;

        const title = sanitizePlainText(raw.title, 200);
        const eventDate = blocks.eventDateLabel
          ? sanitizePlainText(blocks.eventDateLabel, 140)
          : null;
        const customTicker = cfg.tickerText ? sanitizePlainText(cfg.tickerText, 220) : '';
        const tickerText = customTicker || (eventDate ? `${title} — ${eventDate}` : title);

        activeList.push({
          id: sanitizePlainText(raw.id, 80),
          title,
          category_badge: sanitizePlainText(raw.category_badge, 60) || 'Special Notice',
          summary_preview: sanitizePlainText(raw.summary_preview, 400),
          description: sanitizePlainText(raw.raw_message || raw.summary_preview, 1200),
          event_date_label: eventDate,
          location_label: blocks.locationLabel ? sanitizePlainText(blocks.locationLabel, 160) : null,
          flyer_url: sanitizeActionUrl(raw.flyer_url),
          flyer_mime_type: raw.flyer_mime_type ? sanitizePlainText(raw.flyer_mime_type, 80) : null,
          display_mode: normalizeDisplayMode(cfg.displayMode),
          ticker_text: tickerText,
          starts_at: startsAt,
          expires_at: expiresAt,
          is_pinned: Boolean(raw.is_pinned),
          published_at: sanitizePlainText(raw.published_at, 40),
        });
      }

      const sorted = activeList.sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return Date.parse(a.expires_at) - Date.parse(b.expires_at);
      });
      spotlightMemo = { expiresAt: Date.now() + SPOTLIGHT_DEDUPE_TTL_MS, data: sorted };
      return sorted;
    } catch {
      return [];
    }
  })();

  try {
    return await spotlightInFlight;
  } finally {
    spotlightInFlight = null;
  }
}

export async function fetchLiveMinistryUpdates(limit = 8): Promise<{
  updates: MinistryUpdate[];
  source: DataSourceStatus;
}> {
  if (!isSupabaseConfigured) {
    return { updates: [], source: 'fallback' };
  }

  try {
    const data = await supabaseRestGet<Record<string, unknown>>('ministry_updates', {
      select:
        'id,ministry_name,title,body,week_label,event_date_label,location_label,created_at,updated_at',
      status: 'eq.published',
      order: 'sort_order.asc,updated_at.desc',
      limit: String(limit),
    });

    const rows: MinistryUpdate[] = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: sanitizePlainText(r.id, 80),
      ministry_name: sanitizePlainText(r.ministry_name, 120),
      title: sanitizePlainText(r.title, 200),
      body: sanitizePlainText(r.body, 2000),
      week_label: r.week_label ? sanitizePlainText(r.week_label, 100) : null,
      event_date_label: r.event_date_label ? sanitizePlainText(r.event_date_label, 120) : null,
      location_label: r.location_label ? sanitizePlainText(r.location_label, 160) : null,
      published_at: r.updated_at
        ? sanitizePlainText(r.updated_at, 40)
        : r.created_at
          ? sanitizePlainText(r.created_at, 40)
          : null,
    }));

    writeLocalCache(CACHE_KEYS.ministries, rows);
    return { updates: rows, source: 'live' };
  } catch {
    const cached = readLocalCache<MinistryUpdate[]>(CACHE_KEYS.ministries);
    if (cached) {
      return { updates: cached.slice(0, limit), source: 'cache' };
    }
    return { updates: [], source: 'fallback' };
  }
}

let siteOverridesInFlight: Promise<Record<string, string>> | null = null;
const SITE_OVERRIDES_CACHE_KEY = 'syro_clt_site_overrides_v1';

/**
 * Fetches whitelisted plain-text overrides edited by the Vicar / Trustees in the Parish App
 * (`site_content_overrides`), deduplicated across islands and cached in sessionStorage (60s).
 */
export async function fetchLiveSiteOverrides(): Promise<Record<string, string>> {
  if (!isSupabaseConfigured || typeof window === 'undefined') {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(SITE_OVERRIDES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { expiresAt: number; data: Record<string, string> };
      if (parsed?.data && Date.now() < parsed.expiresAt) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore sessionStorage restrictions
  }

  if (siteOverridesInFlight) return siteOverridesInFlight;

  siteOverridesInFlight = (async () => {
    try {
      const rows = await supabaseRestGet<{ slot_key: string; value_text: string }>(
        'site_content_overrides',
        { select: 'slot_key,value_text', limit: '30' }
      );
      const map: Record<string, string> = {};
      for (const row of rows ?? []) {
        const key = sanitizePlainText(row.slot_key, 80);
        const val = sanitizePlainText(row.value_text, 600).replace(/[<>]/g, '');
        if (key && val) map[key] = val;
      }
      try {
        window.sessionStorage.setItem(
          SITE_OVERRIDES_CACHE_KEY,
          JSON.stringify({ expiresAt: Date.now() + 60_000, data: map })
        );
      } catch {
        // Ignore
      }
      return map;
    } catch {
      return {};
    }
  })();

  try {
    return await siteOverridesInFlight;
  } finally {
    siteOverridesInFlight = null;
  }
}

export interface LiveGalleryState {
  photos: ParishGalleryItem[];
  hiddenStaticIds: string[];
}

let galleryStateInFlight: Promise<LiveGalleryState> | null = null;
const GALLERY_STATE_CACHE_KEY = 'syro_clt_live_gallery_v1';

/**
 * Fetches live Cloudflare R2 gallery photos (`public_website_gallery`) and any hidden
 * starter photo IDs (`parish_gallery_hidden_static`), deduplicated and cached for 60s.
 */
export async function fetchLiveGalleryState(): Promise<LiveGalleryState> {
  if (!isSupabaseConfigured || typeof window === 'undefined') {
    return { photos: [], hiddenStaticIds: [] };
  }

  try {
    const raw = window.sessionStorage.getItem(GALLERY_STATE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { expiresAt: number; data: LiveGalleryState };
      if (parsed?.data && Date.now() < parsed.expiresAt) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore sessionStorage restrictions
  }

  if (galleryStateInFlight) return galleryStateInFlight;

  galleryStateInFlight = (async () => {
    try {
      const [photoRows, hiddenRows] = await Promise.all([
        supabaseRestGet<Record<string, unknown>>('public_website_gallery', {
          select: 'id,title,caption,category,date_label,public_url,sort_order,created_at',
          limit: '40',
        }).catch(() => [] as Record<string, unknown>[]),
        supabaseRestGet<{ photo_id: string }>('parish_gallery_hidden_static', {
          select: 'photo_id',
          limit: '40',
        }).catch(() => [] as { photo_id: string }[]),
      ]);

      const validCategories = new Set([
        'Church & Sanctuary',
        'Feasts & Liturgies',
        'Parish Life & Youth',
      ]);

      const photos: ParishGalleryItem[] = [];
      for (const r of photoRows ?? []) {
        const safeUrl = sanitizeActionUrl(r.public_url);
        if (!safeUrl) continue;
        const cat = sanitizePlainText(r.category, 60);
        const category = (
          validCategories.has(cat) ? cat : 'Feasts & Liturgies'
        ) as ParishGalleryItem['category'];
        const title = sanitizePlainText(r.title, 140);
        const caption = sanitizePlainText(r.caption, 400);
        if (!title || !caption) continue;
        photos.push({
          id: `r2-${sanitizePlainText(r.id, 80)}`,
          title,
          category,
          src: safeUrl,
          alt: `${title} — St. Mary's Syro-Malabar Catholic Church, Charlotte`,
          caption,
          dateLabel: r.date_label ? sanitizePlainText(r.date_label, 60) : undefined,
        });
      }

      const hiddenStaticIds = (hiddenRows ?? [])
        .map((h) => sanitizePlainText(h.photo_id, 80))
        .filter(Boolean);

      const result: LiveGalleryState = { photos, hiddenStaticIds };
      try {
        window.sessionStorage.setItem(
          GALLERY_STATE_CACHE_KEY,
          JSON.stringify({ expiresAt: Date.now() + 60_000, data: result })
        );
      } catch {
        // Ignore
      }
      return result;
    } catch {
      return { photos: [], hiddenStaticIds: [] };
    }
  })();

  try {
    return await galleryStateInFlight;
  } finally {
    galleryStateInFlight = null;
  }
}
