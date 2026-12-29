import { expect, test } from '@playwright/test';

const rawBase = (process.env.PUBLIC_BASE_PATH || '/').trim();
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
const routeUrl = (p: string) => (p === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${p}`);

const CORE_ROUTES = [
  { path: '/', heading: "St. Mary's Syro-Malabar Catholic Church" },
  { path: '/visit', heading: 'Plan Your First Visit' },
  { path: '/worship', heading: 'Holy Qurbana & Sacramental Life' },
  { path: '/visiting-priests', heading: 'Welcome, Visiting & Guest Priests' },
  { path: '/liturgy', heading: 'Liturgical Calendar & Bible Readings' },
  { path: '/bulletins', heading: 'Weekly Bulletins & Parish Notices' },
  { path: '/ministries', heading: 'Ministries & Family Units' },
  { path: '/apps', heading: "St. Mary's Parish Apps" },
  { path: '/gallery', heading: 'Church & Events Photo Gallery' },
  { path: '/about', heading: "About St. Mary's Parish" },
  { path: '/contact', heading: 'Contact & Visit Us' },
];

test.describe('Core Parish Pages, English Titles & WCAG Landmarks', () => {
  for (const route of CORE_ROUTES) {
    test(`renders ${route.path} with clean English page title, enhanced top ribbon, and zero console errors`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));

      const response = await page.goto(routeUrl(route.path));
      expect(response?.status()).toBe(200);

      await expect(page.locator('main h1')).toContainText(route.heading);
      await expect(page.locator('main#main-content')).toBeVisible();
      await expect(page.locator('body > header')).toBeVisible();
      await expect(page.locator('body > footer')).toBeVisible();

      // Skip-to-main-content link exists for keyboard accessibility
      await expect(page.locator('a[href="#main-content"]')).toHaveCount(1);

      // Verify zero Malayalam font text inside the page hero / title banner
      const heroMlCount = await page.locator('main > section:first-of-type [lang="ml"]').count();
      expect(heroMlCount).toBe(0);

      // Every visible image has a non-empty alt attribute (unless decorative aria-hidden)
      const missingAltCount = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('img')).filter(
          (img) => img.getAttribute('aria-hidden') !== 'true' && !img.getAttribute('alt')?.trim()
        ).length;
      });
      expect(missingAltCount).toBe(0);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('Syro-Malabar Liturgical Calendar, Readings & Upcoming Choir App', () => {
  test('displays Today Readings on Homepage and interactive date navigation on /liturgy', async ({
    page,
  }) => {
    await page.goto(routeUrl('/'));
    await expect(page.getByText("Today's Syro-Malabar Liturgy & Readings")).toBeVisible();
    await expect(page.getByText('Holy Gospel (Evangelion)')).toBeVisible();

    await page.goto(routeUrl('/liturgy'));
    await expect(
      page.getByText('Nine Liturgical Seasons of the Syro-Malabar Church', { exact: true })
    ).toBeVisible();

    // Wait for React Island hydration, then jump to Dukrana (July 3, 2026)
    await expect(page.locator('[data-hydrated="true"]')).toBeVisible();
    const dateInput = page.locator('#liturgy-date-input');
    await dateInput.fill('2026-07-03');
    await expect(page.getByRole('heading', { level: 3 }).first()).toContainText('Dukrana');
    await expect(page.getByText('John 20:24–29')).toBeVisible();
    await expect(page.getByText('Holy Day of Obligation')).toBeVisible();
  });

  test('renders upcoming Choir Team app space on Home and /apps', async ({
    page,
  }) => {
    await page.goto(routeUrl('/'));
    await expect(page.getByText("St. Mary's Choir Team App")).toBeVisible();
    await expect(page.getByText('Coming Soon').first()).toBeVisible();

    await page.goto(routeUrl('/apps'));
    await expect(page.getByText("St. Mary's Choir Team App")).toBeVisible();
    await expect(page.getByText('English & Malayalam Choirs')).toBeVisible();
    await expect(page.getByText('Launching Soon', { exact: true })).toBeVisible();

    // Verify reading cards link directly to Ephphatha with ?ref= deep-link (2 on weekdays, 4 on Sundays, 6-8+ with co-occurring feasts)
    await page.goto(routeUrl('/liturgy'));
    const ephphathaReadingLinks = page.locator('a[href*="stmarys-hub.github.io/Ephphatha/?ref="]');
    const linkCount = await ephphathaReadingLinks.count();
    expect(linkCount).toBeGreaterThanOrEqual(2);
    await expect(page.getByText('Official Source:', { exact: false })).toBeVisible();

    // Verify Curated Gallery on Home + Full 11-Photo Gallery on /gallery + Holy Matrimony on /worship
    await page.goto(routeUrl('/'));
    await expect(page.getByText('View All 11 Parish Photos →')).toBeVisible();
    await page.goto(routeUrl('/gallery'));
    await expect(page.locator('#main-content img')).toHaveCount(11);
    await page.goto(routeUrl('/worship'));
    await expect(page.getByRole('heading', { name: 'Holy Matrimony', exact: true })).toBeVisible();
  });

  test('renders Website Spotlight notice ribbon and poster only when published from Parish App, and hides when empty', async ({
    page,
  }) => {
    const futureExpiry = new Date(Date.now() + 86_400_000).toISOString();
    const pastStart = new Date(Date.now() - 60_000).toISOString();

    // 1. When no Website Spotlight notice is active, both notice bar and spotlight stay hidden (no static fallback banner)
    await page.route('**/rest/v1/public_website_notices**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.route('**/rest/v1/special_notices**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.goto(routeUrl('/'));
    await expect(page.locator('#parish-notice-bar')).toHaveCount(0);
    await expect(page.locator('#parish-website-spotlight')).toHaveCount(0);

    // 2. When a Website Spotlight notice is active, ribbon and poster appear without showing expiration date,
    // and the same notice is NOT duplicated in the Home Special Messages section
    await page.unroute('**/rest/v1/public_website_notices**');
    await page.unroute('**/rest/v1/special_notices**');
    await page.route('**/rest/v1/public_website_notices**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'spotlight-test-1',
            title: "New Year's Eve Vigil",
            category_badge: 'Feast Day',
            summary_preview: 'Join us for Adoration and Midnight Holy Qurbana.',
            description: 'Join us for Adoration and Midnight Holy Qurbana.',
            event_date_label: 'Thu, Dec 31 at 9:00 PM',
            location_label: null,
            flyer_url: 'https://stmarys-hub.github.io/syro-malabar-clt/images/home1.jpg',
            flyer_mime_type: 'image/jpeg',
            is_pinned: false,
            website_display_mode: 'banner_and_poster',
            ticker_text: "New Year's Eve Vigil — Thu, Dec 31 at 9:00 PM",
            website_starts_at: pastStart,
            website_expires_at: futureExpiry,
            published_at: pastStart,
          },
        ]),
      })
    );
    await page.route('**/rest/v1/special_notices**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'spotlight-test-1',
            title: "New Year's Eve Vigil",
            category_badge: 'Feast Day',
            summary_preview: 'Join us for Adoration and Midnight Holy Qurbana.',
            raw_message: 'Join us for Adoration and Midnight Holy Qurbana.',
            structured_blocks: { eventDateLabel: 'Thu, Dec 31 at 9:00 PM' },
            flyer_url: 'https://stmarys-hub.github.io/syro-malabar-clt/images/home1.jpg',
            flyer_mime_type: 'image/jpeg',
            sign_off: 'Fr. Rajeev Valiyaveettil',
            is_pinned: false,
            published_at: pastStart,
          },
          {
            id: 'other-notice-2',
            title: 'Counseling Session Update',
            category_badge: 'Vicar Note',
            summary_preview: 'Sessions available this weekend.',
            raw_message: 'Sessions available this weekend.',
            structured_blocks: {},
            flyer_url: null,
            flyer_mime_type: null,
            sign_off: 'Fr. Rajeev Valiyaveettil',
            is_pinned: false,
            published_at: pastStart,
          },
        ]),
      })
    );
    await page.goto(routeUrl('/'));
    const noticeBar = page.locator('#parish-notice-bar');
    await expect(noticeBar).toBeVisible();
    await expect(noticeBar).toContainText("New Year's Eve Vigil — Thu, Dec 31 at 9:00 PM");

    const spotlight = page.locator('#parish-website-spotlight');
    await expect(spotlight).toBeVisible();
    await expect(spotlight).toContainText("New Year's Eve Vigil");
    await expect(spotlight).not.toContainText('Active until');

    // Scroll to bulletin section to hydrate LiveBulletinIsland and confirm spotlight is deduplicated
    const bulletinHeading = page.getByText('Parish Bulletin & Announcements');
    await bulletinHeading.scrollIntoViewIfNeeded();
    const specialMessages = page.locator('[aria-label="Special Messages from Our Parish Vicar"]');
    await expect(specialMessages).toBeVisible();
    await expect(specialMessages).toContainText('Counseling Session Update');
    await expect(specialMessages).not.toContainText("New Year's Eve Vigil");

    // Clicking the spotlight poster opens the gallery-style lightbox modal and Escape closes it
    await spotlight.scrollIntoViewIfNeeded();
    await spotlight.getByRole('button', { name: /Enlarge New Year's Eve Vigil poster/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("New Year's Eve Vigil");
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
});

test.describe('Supabase Outage Resilience & Security Boundary', () => {
  test('gracefully falls back to verified schedule & bulletin when Supabase is unreachable', async ({
    page,
  }) => {
    await page.route('**/*.supabase.co/**', (route) => route.abort('failed'));

    await page.goto(routeUrl('/'));
    const main = page.locator('main');
    await expect(main.getByText('Holy Qurbana & Novena Schedule')).toBeVisible();
    await expect(main.getByText('8:00 AM').first()).toBeVisible();
    await expect(main.getByText('10:30 AM').first()).toBeVisible();

    await page.goto(routeUrl('/bulletins'));
    await expect(page.locator('main h1')).toContainText('Weekly Bulletins');
    await expect(page.getByText('Fr. Rajeev Valiyaveettil').first()).toBeVisible();
  });

  test('legacy /admin route is retired (returns 404, zero Firebase scripts)', async ({
    page,
  }) => {
    const res = await page.goto(routeUrl('/admin'));
    expect(res?.status()).toBe(404);
    const html = await page.content();
    expect(html).not.toContain('firebase');
  });
});
