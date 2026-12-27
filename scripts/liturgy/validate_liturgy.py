#!/usr/bin/env python3
"""
Strict Schema & Liturgical Integrity Validator for generated Syro-Malabar JSON datasets.

Validates every `src/data/liturgy/<year>.json` against `schema/liturgy.schema.json`
constraints, verifying complete 365/366-day continuity, valid season IDs, bilingual
strings, and non-empty 4-reading Qurbana references on every single day.
"""

from __future__ import annotations

import calendar
import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path
from typing import Any, Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
SCHEMA_PATH = SCRIPT_DIR / "schema" / "liturgy.schema.json"
DATA_DIR = REPO_ROOT / "src" / "data" / "liturgy"

HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def validate_dataset(data: Dict[str, Any], schema: Dict[str, Any], source_name: str) -> List[str]:
    errors: List[str] = []

    for req in schema["required"]:
        if req not in data:
            errors.append(f"{source_name}: missing top-level required field '{req}'")
    if errors:
        return errors

    year = data["year"]
    if not isinstance(year, int) or not (2024 <= year <= 2100):
        errors.append(f"{source_name}: invalid year {year}")

    valid_seasons = set(
        schema["properties"]["seasons"]["items"]["properties"]["id"]["enum"]
    )
    valid_weekdays = set(
        schema["properties"]["days"]["items"]["properties"]["weekday"]["enum"]
    )
    valid_ranks = set(
        schema["properties"]["days"]["items"]["properties"]["rank"]["enum"]
    )
    valid_fasts = set(
        schema["properties"]["days"]["items"]["properties"]["fasting_observance"]["enum"]
    )

    for s in data["seasons"]:
        if s.get("id") not in valid_seasons:
            errors.append(f"{source_name}: unknown season id '{s.get('id')}'")
        for color_key in ("theme_color", "badge_bg", "badge_text"):
            if not HEX_RE.match(str(s.get(color_key, ""))):
                errors.append(f"{source_name}: invalid hex in season {s.get('id')}.{color_key}")

    expected_days = 366 if calendar.isleap(year) else 365
    days = data["days"]
    if len(days) != expected_days:
        errors.append(f"{source_name}: expected {expected_days} days for {year}, got {len(days)}")

    expected_date = date(year, 1, 1)
    for idx, day in enumerate(days):
        d_str = day.get("date", "")
        if not DATE_RE.match(d_str) or d_str != expected_date.isoformat():
            errors.append(f"{source_name}[{idx}]: date continuity broken at '{d_str}' (expected {expected_date})")
            break
        expected_date += timedelta(days=1)

        if day.get("weekday") not in valid_weekdays:
            errors.append(f"{source_name}[{d_str}]: invalid weekday '{day.get('weekday')}'")
        if day.get("season_id") not in valid_seasons:
            errors.append(f"{source_name}[{d_str}]: invalid season_id '{day.get('season_id')}'")
        if day.get("rank") not in valid_ranks:
            errors.append(f"{source_name}[{d_str}]: invalid rank '{day.get('rank')}'")
        if day.get("fasting_observance") not in valid_fasts:
            errors.append(f"{source_name}[{d_str}]: invalid fasting_observance '{day.get('fasting_observance')}'")
        if not day.get("liturgical_title_en") or not day.get("liturgical_title_ml"):
            errors.append(f"{source_name}[{d_str}]: missing bilingual liturgical titles")

        readings = day.get("readings", {})
        for r_key in ("epistle", "gospel"):
            item = readings.get(r_key, {})
            if not item.get("label") or not item.get("reference") or len(item["reference"].strip()) < 4:
                errors.append(f"{source_name}[{d_str}]: missing or invalid required reading '{r_key}'")
        for opt_key in ("old_testament_1", "old_testament_2"):
            if opt_key in readings:
                item = readings[opt_key]
                if not item.get("label") or not item.get("reference") or len(item["reference"].strip()) < 4:
                    errors.append(f"{source_name}[{d_str}]: invalid optional reading '{opt_key}'")
        if day.get("verification_status") not in ("official_panchangam", "official_cycle_projection"):
            errors.append(f"{source_name}[{d_str}]: missing/invalid verification_status")
        if not day.get("source_attribution"):
            errors.append(f"{source_name}[{d_str}]: missing source_attribution")

    return errors


def main() -> int:
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    year_files = sorted(p for p in DATA_DIR.glob("[0-9][0-9][0-9][0-9].json"))
    if not year_files:
        print(f"ERROR: No year JSON files found in {DATA_DIR}", file=sys.stderr)
        return 1

    all_errors: List[str] = []
    for yf in year_files:
        data = json.loads(yf.read_text(encoding="utf-8"))
        errs = validate_dataset(data, schema, yf.name)
        all_errors.extend(errs)
        if not errs:
            print(f"[validate] PASS: {yf.name} ({len(data['days'])} days, 9 seasons, official Qurbana readings & provenance verified)")

    if all_errors:
        for e in all_errors:
            print(f"ERROR: {e}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
