# St. Mary's Syro-Malabar Catholic Church — Charlotte, NC

Official website of **St. Mary's Syro-Malabar Catholic Church** (`715 E Arrowood Rd, Charlotte, NC 28217`), built with **Astro 5 + Tailwind CSS v4 + Selective React 19 Islands + Read-Only Supabase Sync + Python 3.11+ Syro-Malabar Liturgical Engine**.

## Key Features
- **Authentic Syro-Malabar Liturgical Calendar & Daily Bible Readings (`/liturgy` & Home)**: Python-generated, JSON-Schema-validated dataset covering all 9 East Syriac liturgical seasons (*Subara*, *Yalda*, *Denha*, *Sawma Rabba*, *Qyamta*, *Slihe*, *Qaita*, *Eliya–Sliba–Muse*, *Qudash Edta*), movable feasts, fasting/obligation rules, and 4-part Qurbana Scripture readings (*Law*, *Prophets*, *Apostle/Shliha*, *Holy Gospel/Ewangelion*) in English and Malayalam.
- **Live Read-Only Parish App Integration**: Syncs published weekly bulletins, regular schedules, special Vicar notices, and ministry updates from the St. Mary's Parish App Supabase backend (`anon` key, RLS `SELECT`-only) with `localStorage` SWR caching and zero-downtime static fallback.
- **WCAG 2.1 AA & Near-Zero JS**: Static HTML by default with selective React Islands, bilingual `Noto Sans Malayalam` typography, and strict CSP/security headers (`public/_headers`).

## Quick Start

```bash
# 1. Generate & validate Syro-Malabar liturgical calendar JSON (Python 3.11+)
npm run liturgy:generate
npm run liturgy:validate
npm run liturgy:test

# 2. Start local dev server (http://localhost:4321)
npm run dev

# 3. Typecheck & build production static output (./dist)
npm run build

# 4. Run end-to-end & accessibility Playwright test suite
npm run test:e2e
```

## Legacy Archive
The prior static HTML clone and retired Firebase/Apps Script files are preserved safely on the `legacy-backup` branch (`v1-legacy-archive` tag). See `CONFIGURATION_CHECKLIST.md` for deployment environment variables.
