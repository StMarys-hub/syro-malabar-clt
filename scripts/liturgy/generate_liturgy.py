#!/usr/bin/env python3
"""
Step 2 of the 3-Step Authoritative Syro-Malabar Liturgical Pipeline:
Generate schema-validated annual Syro-Malabar Liturgical Calendar & Lectionary JSON
files in `src/data/liturgy/<year>.json` and `src/data/liturgy/seasons.json`.

Data Resolution Priority (Zero Guesswork):
  1. Direct Official Panchangam Match (`official_panchangam_days.json`):
     Verbatim readings, themes, and co-occurring feast sets from the official
     Syro-Malabar Liturgical Calendar (First Set) PDF published by the
     Commission for Liturgy, Mount St. Thomas.
  2. Official First-Set Cycle Projection (`official_cycle_index.json`):
     For calendar dates outside an imported PDF window (e.g., Jan–Nov 2026 or
     future years 2028+), resolves exact official Synod readings from the
     First-Set liturgical cycle extracted from the official Panchangam PDF.

Usage:
    python scripts/liturgy/generate_liturgy.py --years 2026 2027 2028
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
OFFICIAL_DAYS_PATH = SCRIPT_DIR / "official_panchangam_days.json"
OFFICIAL_CYCLE_PATH = SCRIPT_DIR / "official_cycle_index.json"

sys.path.insert(0, str(SCRIPT_DIR))

from syro_malabar_calendar import (  # noqa: E402
    FIXED_FEASTS,
    ORDINAL_EN,
    ORDINAL_ML,
    SEASON_BY_ID,
    SEASON_CATALOG,
    WEEKDAY_ML,
    build_year_anchors,
    resolve_fasting,
    resolve_movable_special,
    resolve_season_and_week,
)

OFFICIAL_PUBLISHER = (
    "Commission for Liturgy, Syro-Malabar Major Archiepiscopal Curia, Mount St. Thomas"
)


def load_official_sources() -> Tuple[Dict[str, Dict[str, Any]], Dict[str, Any]]:
    if not OFFICIAL_DAYS_PATH.exists() or not OFFICIAL_CYCLE_PATH.exists():
        raise FileNotFoundError(
            "Missing official Panchangam JSON files. Run `python scripts/liturgy/import_panchangam.py` first."
        )
    days_payload = json.loads(OFFICIAL_DAYS_PATH.read_text(encoding="utf-8"))
    cycle_payload = json.loads(OFFICIAL_CYCLE_PATH.read_text(encoding="utf-8"))
    return days_payload.get("days", {}), cycle_payload


def resolve_cycle_readings(
    d: date,
    season_id: str,
    week_num: int,
    weekday_en: str,
    movable_key: Optional[str],
    cycle_index: Dict[str, Any],
) -> Tuple[Dict[str, Any], List[Dict[str, Any]], str]:
    """Resolve official First-Set readings for a date outside the direct PDF window."""
    seasonal_slots: Dict[str, Any] = cycle_index["seasonal_slots"]
    fixed_feasts: Dict[str, Any] = cycle_index["fixed_feasts"]
    movable_feasts: Dict[str, Any] = cycle_index["movable_feasts"]

    mmdd = f"{d.month:02d}-{d.day:02d}"
    alt_sets: List[Dict[str, Any]] = []

    # 1. Movable solemnity/feast takes precedence (Nineveh, Holy Week, Easter, Ascension, Pentecost)
    if movable_key and movable_key in movable_feasts:
        mv = movable_feasts[movable_key]
        return (
            mv["readings"],
            list(mv.get("alternate_reading_sets", [])),
            f"Projected from {mv['liturgical_title_en']} (Official First Set, ref {mv['reference_date']}).",
        )

    # 2. Fixed solemnity on a non-Sunday (e.g., Christmas, Epiphany, Dukrana, Assumption)
    ff = fixed_feasts.get(mmdd)
    if ff and "readings" in ff and weekday_en != "Sunday":
        return (
            ff["readings"],
            list(ff.get("alternate_reading_sets", [])),
            f"Projected from {ff['liturgical_title_en']} (Official First Set, ref {ff['reference_date']}).",
        )

    # 3. Seasonal slot: (season_id, week_num, weekday_en)
    slot_key = f"{season_id}|{week_num}|{weekday_en}"
    slot = seasonal_slots.get(slot_key)

    # Handle variable-length seasons (e.g. extra week of Epiphany or Elijah-Cross-Moses in some years)
    if slot is None:
        for w in range(week_num - 1, 0, -1):
            cand = seasonal_slots.get(f"{season_id}|{w}|{weekday_en}")
            if cand is not None:
                slot = cand
                break
    if slot is None:
        # Fallback to any week in the same season + weekday
        for k, cand in seasonal_slots.items():
            if k.startswith(f"{season_id}|") and k.endswith(f"|{weekday_en}"):
                slot = cand
                break

    if slot is None:
        raise RuntimeError(f"No official seasonal slot found for {d.isoformat()} ({slot_key})")

    # Attach any co-occurring fixed-date feast reading sets (e.g. Holy Childhood Day Dec 28)
    if ff:
        if ff.get("readings"):
            alt_sets.append(
                {
                    "title": ff.get("liturgical_title_en", f"Feast ({mmdd})"),
                    "notes": "",
                    "readings": ff["readings"],
                }
            )
        alt_sets.extend(ff.get("alternate_reading_sets", []))

    # First Sunday of Nativity also carries Feast of the Holy Family in the Syro-Malabar calendar
    if season_id == "yalda" and week_num == 1 and weekday_en == "Sunday":
        hf = fixed_feasts.get("12-27", {}).get("alternate_reading_sets", [])
        for item in hf:
            if "Holy Family" in item.get("title", "") and not any(
                "Holy Family" in x.get("title", "") for x in alt_sets
            ):
                alt_sets.append(item)

    return (
        slot["readings"],
        alt_sets,
        f"Projected from {slot['liturgical_title_en']} (Official First Set, ref {slot['reference_date']}).",
    )


def generate_year_dataset(
    year: int,
    official_days: Dict[str, Dict[str, Any]],
    cycle_index: Dict[str, Any],
) -> Dict[str, Any]:
    anchors = build_year_anchors(year)
    start = date(year, 1, 1)
    end = date(year, 12, 31)
    total_days = (end - start).days + 1
    days_list: List[Dict[str, Any]] = []

    direct_count = 0
    projected_count = 0

    for offset in range(total_days):
        d = start + timedelta(days=offset)
        iso = d.isoformat()
        weekday_en = d.strftime("%A")
        weekday_ml = WEEKDAY_ML[weekday_en]
        season_id, week_num = resolve_season_and_week(d, anchors)
        season_meta = SEASON_BY_ID[season_id]

        ord_en = ORDINAL_EN[min(week_num - 1, len(ORDINAL_EN) - 1)]
        ord_ml = ORDINAL_ML[min(week_num - 1, len(ORDINAL_ML) - 1)]

        movable = resolve_movable_special(d, anchors)
        fixed = FIXED_FEASTS.get((d.month, d.day))

        feasts: List[Dict[str, str]] = []
        movable_key: Optional[str] = None
        rank = "sunday" if weekday_en == "Sunday" else "feria"
        is_obligation = weekday_en == "Sunday"

        # Default seasonal titles
        if weekday_en == "Sunday":
            title_en = f"{ord_en} Sunday of {season_meta['name_en']}"
            title_ml = f"{season_meta['name_ml']} — {ord_ml} ഞായർ"
        else:
            title_en = f"{weekday_en} of the {ord_en} Week of {season_meta['name_en']}"
            title_ml = f"{season_meta['name_ml']} — {ord_ml} ആഴ്ചയിലെ {weekday_ml}"

        if movable:
            m_rank, m_obl, m_en, m_ml, m_key = movable
            feasts.append({"name_en": m_en, "name_ml": m_ml})
            rank = m_rank
            is_obligation = is_obligation or m_obl
            title_en = m_en
            title_ml = m_ml
            movable_key = m_key

        if fixed:
            f_rank, f_obl, f_en, f_ml, _f_key = fixed
            feasts.append({"name_en": f_en, "name_ml": f_ml})
            is_obligation = is_obligation or f_obl
            if not movable or (f_rank == "solemnity" and movable[0] not in ("solemnity",)):
                if f_rank == "solemnity" or (weekday_en != "Sunday" and f_rank in ("feast", "memorial")):
                    rank = f_rank
                    title_en = f_en
                    title_ml = f_ml

        # Resolve authoritative readings
        official = official_days.get(iso)
        if official and official.get("readings"):
            direct_count += 1
            readings = official["readings"]
            alt_sets = official.get("alternate_reading_sets", [])
            if official.get("liturgical_title_en"):
                title_en = official["liturgical_title_en"]
            if official.get("is_solemnity_cross") and rank == "feria":
                rank = "solemnity"
            # Add any co-occurring named feast from alternate_reading_sets into feasts list
            # Filter out non-feast liturgical theme lines (e.g. "Blessed are you among women")
            existing_names = {f["name_en"].lower() for f in feasts}
            for alt in alt_sets:
                alt_title = alt.get("title", "").strip()
                if (
                    alt_title
                    and not alt_title.endswith("(Alternate)")
                    and not alt_title.lower().startswith("blessed are you")
                    and alt_title.lower() not in existing_names
                ):
                    feasts.append({"name_en": alt_title, "name_ml": ""})
                    existing_names.add(alt_title.lower())

            rubric = official.get("rubric_notes", "").strip()
            notes = rubric if rubric else f"Official Syro-Malabar Qurbana Lectionary — {title_en}."
            source_attr = f"{official['source_title']} — {official['source_publisher']}"
            ver_status = "official_panchangam"
        else:
            projected_count += 1
            readings, alt_sets, proj_note = resolve_cycle_readings(
                d, season_id, week_num, weekday_en, movable_key, cycle_index
            )
            existing_names = {f["name_en"].lower() for f in feasts}
            for alt in alt_sets:
                alt_title = alt.get("title", "").strip()
                if (
                    alt_title
                    and not alt_title.endswith("(Alternate)")
                    and not alt_title.lower().startswith("blessed are you")
                    and alt_title.lower() not in existing_names
                ):
                    feasts.append({"name_en": alt_title, "name_ml": ""})
                    existing_names.add(alt_title.lower())
            notes = proj_note
            source_attr = (
                f"Syro-Malabar Liturgical Calendar (First Set Cycle) — {OFFICIAL_PUBLISHER}"
            )
            ver_status = "official_cycle_projection"

        fasting_code, fasting_label = resolve_fasting(d, season_id, anchors)

        day_obj: Dict[str, Any] = {
            "date": iso,
            "weekday": weekday_en,
            "season_id": season_id,
            "season_name_en": season_meta["name_en"],
            "season_name_ml": season_meta["name_ml"],
            "week_number": week_num,
            "liturgical_title_en": title_en,
            "liturgical_title_ml": title_ml,
            "rank": rank,
            "is_day_of_obligation": is_obligation,
            "fasting_observance": fasting_code,
            "fasting_label_en": fasting_label,
            "feasts": feasts,
            "readings": readings,
            "liturgical_notes": notes,
            "source_attribution": source_attr,
            "verification_status": ver_status,
        }
        if alt_sets:
            day_obj["alternate_reading_sets"] = alt_sets

        days_list.append(day_obj)

    return {
        "year": year,
        "tradition": "Syro-Malabar Catholic Church (East Syriac Rite)",
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source_summary": (
            f"Official Syro-Malabar Liturgical Calendar (First Set) — "
            f"{direct_count} direct Panchangam days, {projected_count} official First-Set cycle days."
        ),
        "seasons": SEASON_CATALOG,
        "days": days_list,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Syro-Malabar Liturgical JSON datasets.")
    parser.add_argument(
        "--years",
        nargs="+",
        type=int,
        default=[2026, 2027, 2028],
        help="Target calendar years",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=REPO_ROOT / "src" / "data" / "liturgy",
        help="Output directory for generated JSON files",
    )
    args = parser.parse_args()

    official_days, cycle_index = load_official_sources()

    out_dir: Path = args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)

    seasons_path = out_dir / "seasons.json"
    seasons_path.write_text(
        json.dumps(SEASON_CATALOG, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    public_liturgy_dir = REPO_ROOT / "public" / "data" / "liturgy"
    public_liturgy_dir.mkdir(parents=True, exist_ok=True)
    (public_liturgy_dir / "seasons.json").write_text(
        json.dumps(SEASON_CATALOG, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    sorted_years = sorted(set(args.years))
    for yr in sorted_years:
        dataset = generate_year_dataset(yr, official_days, cycle_index)
        target = out_dir / f"{yr}.json"
        target.write_text(
            json.dumps(dataset, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        # Compact static JSON for on-demand browser fetch (Website + Parish App)
        public_target = public_liturgy_dir / f"{yr}.json"
        public_target.write_text(
            json.dumps(dataset, ensure_ascii=False, separators=(",", ":")) + "\n",
            encoding="utf-8",
        )
        print(f"[liturgy] Generated {target.relative_to(REPO_ROOT)} & {public_target.relative_to(REPO_ROOT)} — {dataset['source_summary']}")

    manifest = {
        "years": sorted_years,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    (public_liturgy_dir / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n",
        encoding="utf-8",
    )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
