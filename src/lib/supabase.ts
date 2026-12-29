const supabaseUrl = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const supabaseAnonKey = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project-ref')
);

/**
 * Strictly Read-Only PostgREST GET Fetcher (Zero-Write Architectural Guarantee).
 *
 * - Hard-locked to HTTP `GET` against `/rest/v1/<table>` (no POST/PATCH/PUT/DELETE,
 *   no Auth session storage, no Realtime WebSocket overhead, ~240 KB lighter bundle).
 * - Enforces a 6-second AbortController timeout so slow networks fall back cleanly.
 */
export async function supabaseRestGet<T>(
  table:
    | 'weekly_bulletins'
    | 'public_website_bulletins'
    | 'regular_schedules'
    | 'special_notices'
    | 'ministry_updates'
    | 'public_website_notices'
    | 'site_content_overrides'
    | 'public_website_gallery'
    | 'parish_gallery_hidden_static',
  params: Record<string, string>,
  timeoutMs = 6000
): Promise<T[]> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase read-only client is not configured');
  }

  const qs = new URLSearchParams(params).toString();
  const endpoint = `${supabaseUrl}/rest/v1/${table}?${qs}`;

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Supabase REST GET ${table} returned HTTP ${response.status}`);
    }

    const json = (await response.json()) as unknown;
    return Array.isArray(json) ? (json as T[]) : [];
  } finally {
    globalThis.clearTimeout(timer);
  }
}
