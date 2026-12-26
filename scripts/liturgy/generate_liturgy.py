#!/usr/bin/env python3
"""
Generate schema-validated annual Syro-Malabar Liturgical Calendar & Lectionary JSON
files in `src/data/liturgy/<year>.json` and `src/data/liturgy/seasons.json`.

Usage:
    python scripts/liturgy/generate_liturgy.py --years 2026 2027
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
sys.path.insert(0, str(SCRIPT_DIR))

from lectionary_data import (  # noqa: E402
    SEASON_WEEKDAY_READINGS,
    SPECIAL_FEAST_READINGS,
    SUNDAY_READINGS,
)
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


def format_readings(quad: tuple[str, str, str, str]) -> Dict[str, Dict[str, str]]:
    return {
        "old_testament_1": {"label": "Law / Old Testament I", "reference": quad[0]},
        "old_testament_2": {"label": "Prophets / Old Testament II", "reference": quad[1]},
        "epistle": {"label": "Apostle (Shliha)", "reference": quad[2]},
        "gospel": {"label": "Holy Gospel (Ewangelion)", "reference": quad[3]},
    }


def generate_year_dataset(year: int) -> Dict[str, Any]:
    anchors = build_year_anchors(year)
    start = date(year, 1, 1)
    end = date(year, 12, 31)
    total_days = (end - start).days + 1
    days_list: List[Dict[str, Any]] = []

    for offset in range(total_days):
        d = start + timedelta(days=offset)
        weekday_en = d.strftime("%A")
        weekday_ml = WEEKDAY_ML[weekday_en]
        season_id, week_num = resolve_season_and_week(d, anchors)
        season_meta = SEASON_BY_ID[season_id]

        ord_en = ORDINAL_EN[min(week_num - 1, len(ORDINAL_EN) - 1)]
        ord_ml = ORDINAL_ML[min(week_num - 1, len(ORDINAL_ML) - 1)]

        movable = resolve_movable_special(d, anchors)
        fixed = FIXED_FEASTS.get((d.month, d.day))

        feasts: List[Dict[str, str]] = []
        special_key: str | None = None
        rank = "sunday" if weekday_en == "Sunday" else "feria"
        is_obligation = weekday_en == "Sunday"

        # Default seasonal titles
        if weekday_en == "Sunday":
            title_en = f"{ord_en} Sunday of {season_meta['name_en']}"
            title_ml = f"{season_meta['name_ml']} — {ord_ml} ഞായർ"
        else:
            title_en = f"{weekday_en} of the {ord_en} Week of {season_meta['name_en']}"
            title_ml = f"{season_meta['name_ml']} — {ord_ml} ആഴ്ചയിലെ {weekday_ml}"

        # Movable feasts/solemnities take liturgical precedence during Holy Week/Pascha/Nineveh
        if movable:
            m_rank, m_obl, m_en, m_ml, m_key = movable
            feasts.append({"name_en": m_en, "name_ml": m_ml})
            rank = m_rank
            is_obligation = is_obligation or m_obl
            title_en = m_en
            title_ml = m_ml
            special_key = m_key

        if fixed:
            f_rank, f_obl, f_en, f_ml, f_key = fixed
            # Avoid duplicating if movable solemnity overrides, still record commemoration
            feasts.append({"name_en": f_en, "name_ml": f_ml})
            is_obligation = is_obligation or f_obl
            if not movable or (f_rank == "solemnity" and movable[0] not in ("solemnity",)):
                if f_rank == "solemnity" or (weekday_en != "Sunday" and f_rank in ("feast", "memorial")):
                    rank = f_rank
                    title_en = f_en
                    title_ml = f_ml
                if special_key is None:
                    special_key = f_key

        # Resolve 4-reading Qurbana lectionary
        if special_key and special_key in SPECIAL_FEAST_READINGS:
            quad, notes = SPECIAL_FEAST_READINGS[special_key]
        elif weekday_en == "Sunday":
            quad = SUNDAY_READINGS.get(
                (season_id, week_num),
                SUNDAY_READINGS.get((season_id, 1), ("Genesis 1:1–5", "Isaiah 40:1–8", "Romans 1:1–7", "John 1:1–14")),
            )
            notes = f"Syro-Malabar Sunday Qurbana Lectionary — {title_en}."
        else:
            ferial_cycle = SEASON_WEEKDAY_READINGS[season_id]
            quad = ferial_cycle[d.weekday() % len(ferial_cycle)]
            notes = f"Syro-Malabar Ferial Qurbana Lectionary — {season_meta['name_en']} (Week {week_num})."

        fasting_code, fasting_label = resolve_fasting(d, season_id, anchors)

        days_list.append(
            {
                "date": d.isoformat(),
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
                "readings": format_readings(quad),
                "liturgical_notes": notes,
            }
        )

    return {
        "year": year,
        "tradition": "Syro-Malabar Catholic Church (East Syriac Rite)",
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "seasons": SEASON_CATALOG,
        "days": days_list,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Syro-Malabar Liturgical JSON datasets.")
    parser.add_argument("--years", nargs="+", type=int, default=[2026, 2027], help="Target calendar years")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=REPO_ROOT / "src" / "data" / "liturgy",
        help="Output directory for generated JSON files",
    )
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)

    seasons_path = out_dir / "seasons.json"
    seasons_path.write_text(
        json.dumps(SEASON_CATALOG, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    for yr in args.years:
        dataset = generate_year_dataset(yr)
        target = out_dir / f"{yr}.json"
        target.write_text(
            json.dumps(dataset, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"[liturgy] Generated {target.relative_to(REPO_ROOT)} ({len(dataset['days'])} days)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
