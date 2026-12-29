import { expect, test } from '@playwright/test';

const rawBase = (process.env.PUBLIC_BASE_PATH || '/').trim();
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
const routeUrl = (p: string) => (p === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${p}`);

const CORE_ROUTES = [
  { path: '/', heading: "St. Mary's Syro-Malabar Catholic Church" },
  { path: '/worship', heading: 'Holy Qurbana & Sacramental Life' },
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

  test('renders one-line Parish Notice ribbon when posted and auto-hides when cleared', async ({
    page,
  }) => {
    // Isolate parish-notice.txt behavior from any live Supabase spotlight/special notices
    await page.route('**/rest/v1/public_website_notices**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );
    await page.route('**/rest/v1/special_notices**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );

    await page.goto(routeUrl('/'));
    const noticeBar = page.locator('#parish-notice-bar');
    await expect(noticeBar).toBeVisible();
    await expect(noticeBar).toContainText('PARISH NOTICE');
    await expect(noticeBar).toContainText('Christmas Eve Qurbana');

    // Simulate clearing parish-notice.txt -> bar hides cleanly
    await page.route('**/parish-notice.txt', (route) =>
      route.fulfill({ status: 200, contentType: 'text/plain', body: '# No active notice\n' })
    );
    await page.goto(routeUrl('/'));
    await expect(page.locator('#parish-notice-bar')).toHaveCount(0);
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
