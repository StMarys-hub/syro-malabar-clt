# Syro-Malabar Liturgical Calendar & Lectionary — 3-Step Authoritative Pipeline

All daily Holy Qurbana readings on this website are sourced from the official **Syro-Malabar Liturgical Calendar (First Set)** (*Panchangam*) published by the **Commission for Liturgy, Syro-Malabar Major Archiepiscopal Curia, Mount St. Thomas, Kakkanad**.

## The 3-Step Pipeline

### Step 1 — Official Source Ingestion (`import_panchangam.py`)
Parses official annual English *Panchangam* PDFs stored in `scripts/liturgy/sources/` into:
- `scripts/liturgy/official_panchangam_days.json` — exact day-by-day readings, themes, and co-occurring feast reading sets (e.g., *Feast of the Holy Family*, *Holy Childhood Day*).
- `scripts/liturgy/official_cycle_index.json` — reusable First-Set liturgical cycle index derived directly from the official PDF so dates outside the PDF window (including future years such as 2028+) automatically use verified Synod readings with zero approximations.

```powershell
# Parse PDFs already in scripts/liturgy/sources/
python scripts/liturgy/import_panchangam.py

# Or check syromalabarliturgy.org for newly published annual English Panchangam PDFs first:
python scripts/liturgy/import_panchangam.py --fetch-latest
```

### Step 2 — Annual Calendar & Lectionary Generation (`generate_liturgy.py`)
Generates `src/data/liturgy/<year>.json` and `src/data/liturgy/seasons.json`, tagging every day with `verification_status` (`official_panchangam` or `official_cycle_projection`) and `source_attribution`.

```powershell
python scripts/liturgy/generate_liturgy.py --years 2026 2027 2028
```

### Step 3 — Automated 3-Layer Fact-Check & Schema Gate (`validate_liturgy.py` + `fact_check_liturgy.py`)
Runs automatically on every GitHub Actions build and locally before deployment:
1. **Layer 1 (Canonical 73-Book Catholic Bible Bounds):** Validates every Scripture citation across all years against `canonical_bible_bounds.json` (derived from Ephphatha's 73-book Catholic Bible).
2. **Layer 2 (Official Synod Anchor-Date Regression Suite):** Verifies exact readings on key anchor dates (Christmas, Holy Family `Mt 2:13–14, 19–23`, Holy Childhood `Mt 2:13–18`, Epiphany, Great Fast, Palm Sunday, Easter, Dukrana).
3. **Layer 3 (Provenance & Zero-Approximation Gate):** Confirms 100% of days carry valid `source_attribution`, `verification_status`, and pass strict JSON Schema validation (`schema/liturgy.schema.json`).

```powershell
python scripts/liturgy/validate_liturgy.py
python scripts/liturgy/fact_check_liturgy.py
python -m unittest discover -s scripts/liturgy/tests -v
```
