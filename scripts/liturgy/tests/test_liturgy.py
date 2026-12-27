import json
import sys
import unittest
from datetime import date
from pathlib import Path

LITURGY_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(LITURGY_DIR))

from generate_liturgy import generate_year_dataset, load_official_sources  # noqa: E402
from syro_malabar_calendar import (  # noqa: E402
    build_year_anchors,
    compute_easter,
    compute_subara_start,
)
from validate_liturgy import SCHEMA_PATH, validate_dataset  # noqa: E402


class TestSyroMalabarLiturgyEngine(unittest.TestCase):
    def test_easter_dates(self) -> None:
        self.assertEqual(compute_easter(2026), date(2026, 4, 5))
        self.assertEqual(compute_easter(2027), date(2027, 3, 28))
        self.assertEqual(compute_easter(2028), date(2028, 4, 16))

    def test_subara_starts_fourth_sunday_before_christmas(self) -> None:
        # 2026: Dec 25 is Friday -> 4th Sunday before is Nov 29
        self.assertEqual(compute_subara_start(2026), date(2026, 11, 29))
        # 2027: Dec 25 is Saturday -> 4th Sunday before is Nov 28
        self.assertEqual(compute_subara_start(2027), date(2027, 11, 28))

    def test_key_syro_malabar_feasts_and_seasons_2026(self) -> None:
        anchors = build_year_anchors(2026)
        self.assertEqual(anchors.oshana_sunday, date(2026, 3, 29))
        self.assertEqual(anchors.pesaha_thursday, date(2026, 4, 2))
        self.assertEqual(anchors.passion_friday, date(2026, 4, 3))
        self.assertEqual(anchors.pentecost_sunday, date(2026, 5, 24))

        official_days, cycle_index = load_official_sources()
        dataset = generate_year_dataset(2026, official_days, cycle_index)
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
        errors = validate_dataset(dataset, schema, "2026.json")
        self.assertEqual(errors, [])

        by_date = {d["date"]: d for d in dataset["days"]}
        self.assertEqual(by_date["2026-01-06"]["season_id"], "denha")
        self.assertTrue(by_date["2026-01-06"]["is_day_of_obligation"])
        self.assertEqual(by_date["2026-07-03"]["rank"], "solemnity")
        self.assertIn("Dukrana", by_date["2026-07-03"]["liturgical_title_en"])
        self.assertEqual(by_date["2026-08-15"]["rank"], "solemnity")
        self.assertTrue(by_date["2026-08-15"]["is_day_of_obligation"])
        self.assertEqual(by_date["2026-12-25"]["season_id"], "yalda")
        self.assertEqual(by_date["2026-12-26"]["season_id"], "yalda")
        # Verify official Synod Panchangam Dec 27, 2026 readings (First Sunday of Nativity + Holy Family)
        dec27 = by_date["2026-12-27"]
        self.assertEqual(dec27["verification_status"], "official_panchangam")
        self.assertEqual(dec27["readings"]["gospel"]["reference"], "Matthew 2:1–12")
        hf_sets = [a for a in dec27.get("alternate_reading_sets", []) if "Holy Family" in a["title"]]
        self.assertTrue(hf_sets)
        self.assertEqual(hf_sets[0]["readings"]["gospel"]["reference"], "Matthew 2:13–14, 19–23")

    def test_leap_year_2028_validation(self) -> None:
        official_days, cycle_index = load_official_sources()
        dataset = generate_year_dataset(2028, official_days, cycle_index)
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
        errors = validate_dataset(dataset, schema, "2028.json")
        self.assertEqual(errors, [])
        self.assertEqual(len(dataset["days"]), 366)


if __name__ == "__main__":
    unittest.main()
