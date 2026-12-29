export type LiturgicalSeasonId =
  | 'subara'
  | 'yalda'
  | 'denha'
  | 'sawma-rabba'
  | 'qyamta'
  | 'slihe'
  | 'qaita'
  | 'eliya-sliba-muse'
  | 'qudash-edta';

export interface LiturgicalSeasonMeta {
  id: LiturgicalSeasonId;
  name_en: string;
  name_ml: string;
  theme_color: string;
  badge_bg: string;
  badge_text: string;
  description: string;
}

export interface ReadingReference {
  label: string;
  reference: string;
  theme?: string;
  full_reference?: string;
}

export interface ReadingSet {
  old_testament_1?: ReadingReference;
  old_testament_2?: ReadingReference;
  epistle: ReadingReference;
  gospel: ReadingReference;
}

export interface AlternateReadingSet {
  title: string;
  notes?: string;
  readings: ReadingSet;
}

export interface LiturgicalFeast {
  name_en: string;
  name_ml: string;
}

export interface LiturgicalDay {
  date: string;
  weekday: string;
  season_id: LiturgicalSeasonId;
  season_name_en: string;
  season_name_ml: string;
  week_number: number;
  liturgical_title_en: string;
  liturgical_title_ml: string;
  rank: 'solemnity' | 'feast' | 'sunday' | 'memorial' | 'feria';
  is_day_of_obligation: boolean;
  fasting_observance: string;
  fasting_label_en: string;
  feasts: LiturgicalFeast[];
  readings: ReadingSet;
  alternate_reading_sets?: AlternateReadingSet[];
  liturgical_notes: string;
  source_attribution: string;
  verification_status: 'official_panchangam' | 'official_cycle_projection';
}

export interface LiturgicalYearDataset {
  year: number;
  tradition: string;
  generated_at: string;
  source_summary?: string;
  seasons: LiturgicalSeasonMeta[];
  days: LiturgicalDay[];
}

// ============================================================================
// SUPABASE READ-ONLY PARISH DATA TYPES
// ============================================================================

export type AnnouncementPriority = 'normal' | 'important' | 'urgent';

export interface ActionAttachment {
  label: string;
  kind?: string;
  url: string;
}

export interface AnnouncementCard {
  id: string;
  order: number;
  title: string;
  priority?: AnnouncementPriority | null;
  category: string;
  dateTimeLabel?: string | null;
  locationLabel?: string | null;
  body: string;
  actions?: ActionAttachment[];
}

export interface DailyScheduleService {
  time: string;
  title: string;
  celebrant?: string | null;
}

export interface DailyScheduleEntry {
  date: string;
  dayLabel: string;
  feastNote?: string | null;
  items: DailyScheduleService[];
}

export interface PastoralSignOff {
  closing: string;
  name: string;
  title: string;
  email: string;
  website: string;
}

export interface WeeklyBulletin {
  id: string;
  week_start: string;
  week_end: string;
  title: string;
  subtitle: string;
  greeting: string;
  intro_text?: string | null;
  daily_schedule: DailyScheduleEntry[];
  announcements: AnnouncementCard[];
  sign_off: PastoralSignOff;
  status: 'draft' | 'published';
  published_at?: string | null;
  scheduled_publish_at?: string | null;
  updated_at: string;
}

export interface RegularScheduleItem {
  id: string;
  sort_order: number;
  group_name: string;
  day_label: string;
  time_label: string;
  title: string;
  location?: string | null;
  notes?: string | null;
  is_active: boolean;
}

export interface SpecialNoticeLink {
  label: string;
  url: string;
}

export type WebsiteDisplayMode = 'ticker_only' | 'poster_spotlight' | 'banner_and_poster';

export interface WebsiteSpotlightConfig {
  enabled: boolean;
  displayMode: WebsiteDisplayMode;
  tickerText?: string | null;
  startsAt?: string | null;
  expiresAt?: string | null;
}

export interface WebsiteSpotlightNotice {
  id: string;
  title: string;
  category_badge: string;
  summary_preview: string;
  description: string;
  event_date_label?: string | null;
  location_label?: string | null;
  flyer_url?: string | null;
  flyer_mime_type?: string | null;
  display_mode: WebsiteDisplayMode;
  ticker_text: string;
  starts_at?: string | null;
  expires_at: string;
  is_pinned: boolean;
  published_at: string;
}

export interface SpecialNotice {
  id: string;
  title: string;
  category_badge: string;
  summary_preview: string;
  raw_message: string;
  event_date_label?: string | null;
  location_label?: string | null;
  flyer_url?: string | null;
  flyer_mime_type?: string | null;
  external_links: SpecialNoticeLink[];
  sign_off: string;
  is_pinned: boolean;
  published_at: string;
}

export interface MinistryUpdate {
  id: string;
  ministry_name: string;
  title: string;
  body: string;
  week_label?: string | null;
  event_date_label?: string | null;
  location_label?: string | null;
  published_at?: string | null;
}

export interface TrusteeContact {
  name: string;
  role: string;
}

export interface ParishInfo {
  parish_name: string;
  diocese_name: string;
  address_line: string;
  maps_url: string;
  phone: string;
  email: string;
  website_url: string;
  vicar_name: string;
  vicar_title: string;
  trustees: TrusteeContact[];
}

export type DataSourceStatus = 'live' | 'cache' | 'fallback';
