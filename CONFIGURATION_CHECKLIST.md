# Configuration & Cutover Checklist
**St. Mary's Syro-Malabar Catholic Church, Charlotte, NC (`syro-malabar-clt`)**

All parish contact facts, clergy details, Qurbana schedules, South Carolina outreach missions, 16 ministries, and Supabase table contracts are already populated from verified ground truth. Use this checklist when deploying or updating credentials.

---

## 1. Environment Variables (Read-Only Supabase & Domain)

Local `.env` is already configured (and gitignored). For **GitHub Actions** (`Settings → Secrets and variables → Actions → Variables`) or **Cloudflare Pages**:

| Variable | GitHub Pages Preview Value | Production (`stmarysyroclt.org`) Value |
| :--- | :--- | :--- |
| `PUBLIC_SITE_URL` | `https://stmarys-hub.github.io` | `https://stmarysyroclt.org` |
| `PUBLIC_BASE_PATH` | `/syro-malabar-clt` | `/` |
| `PUBLIC_SUPABASE_URL` | *(Same `https://<project-ref>.supabase.co` as Parish App)* | *(Same)* |
| `PUBLIC_SUPABASE_ANON_KEY` | *(Same read-only public `anon` key as Parish App)* | *(Same)* |

> **Security Note:** Never configure `SUPABASE_SERVICE_ROLE_KEY` in this repository. If `PUBLIC_SUPABASE_URL` or `PUBLIC_SUPABASE_ANON_KEY` are omitted, the website automatically renders verified parish schedules and bulletins from `src/data/parishContent.ts`.

---

## 2. Updating or Removing the One-Line Parish Notice Ribbon

The homepage features an instant attention ribbon (`[ PARISH NOTICE ]`) directly under the Hero banner:

- **To post or update a notice**: Edit `public/parish-notice.txt` (directly on GitHub or locally) with a single line, for example:
  ```text
  Christmas Eve Qurbana @7.30PM. Christmas Day Qurbana @9.00AM
  ```
- **Optional auto-expiry date**: Prefix the line with `YYYY-MM-DD |` so it removes itself automatically after the event passes:
  ```text
  2027-01-02 | New Year's Eve Qurbana @10:30PM • New Year's Day Qurbana @9:30AM
  ```
- **To remove/hide the ribbon**: Delete or comment out (`#`) the active line in `public/parish-notice.txt`. When empty, the bar disappears completely (unless a **Pinned Special Notice** is currently pinned in the Parish App, in which case it displays that pinned notice automatically).

---

## 3. Optional Future Drop-In Updates

- **Custom Parish App Subdomain (`app.stmarysyroclt.org`)**: Currently `https://parish-7tg.pages.dev/` is active. Once a DNS CNAME for `app.stmarysyroclt.org` is added, update `SOCIAL_LINKS.parishApp` in `src/data/parishContent.ts`.
- **Dedicated Online Giving Link (Zelle / Stripe / Diocesan Giving)**: Currently `/visit#giving` routes parishioners to **Parish On Net** and the Parish Office. If a direct online donation URL is enabled, update `#giving` in `src/pages/visit.astro`.
- **Adding Church & Event Photos to the Gallery**: Place new photos (`.jpg`, `.webp`, or `.png`) in `public/images/` and append an entry to `PARISH_GALLERY_BASE` in `src/data/parishContent.ts` (`category: 'Church & Sanctuary'` or `'Feasts & Events'`).
- **Annual Parish Council / Ministry Leads Refresh**: Edit `VERIFIED_PARISH_INFO.trustees`, `PARISH_COUNCIL_MEMBERS`, `WARD_REPRESENTATIVES`, or `MINISTRIES_LIST` in `src/data/parishContent.ts`.
- **Extending Liturgical Calendar Years**: Run `npm run liturgy:generate` (or `python scripts/liturgy/generate_liturgy.py --years 2026 2027 2028`) and `npm run liturgy:validate`.
