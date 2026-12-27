#!/usr/bin/env python3
"""
Step 1 of the 3-Step Authoritative Syro-Malabar Liturgical Pipeline:
Ingest official Syro-Malabar Liturgical Calendar (Panchangam) PDFs published by
the Commission for Liturgy, Syro-Malabar Major Archiepiscopal Curia, Mount St. Thomas.

Outputs:
  1. scripts/liturgy/official_panchangam_days.json
     Exact day-by-day official records for every date present in the source PDFs.
  2. scripts/liturgy/official_cycle_index.json
     Reusable First-Set liturgical cycle lookup (seasonal slots, fixed feasts,
     and movable feasts) derived directly from the official Panchangam so past
     and future calendar years use verified Synod readings with zero guesswork.

Usage:
  python scripts/liturgy/import_panchangam.py
  python scripts/liturgy/import_panchangam.py --fetch-latest
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from pypdf import PdfReader

SCRIPT_DIR = Path(__file__).resolve().parent
SOURCES_DIR = SCRIPT_DIR / "sources"
BOUNDS_PATH = SCRIPT_DIR / "canonical_bible_bounds.json"
OUT_DAYS_PATH = SCRIPT_DIR / "official_panchangam_days.json"
OUT_CYCLE_PATH = SCRIPT_DIR / "official_cycle_index.json"

sys.path.insert(0, str(SCRIPT_DIR))
from syro_malabar_calendar import (  # noqa: E402
    build_year_anchors,
    resolve_movable_special,
    resolve_season_and_week,
)

LITURGICAL_TEXTS_URL = "https://www.syromalabarliturgy.org/liturgical_texts"

MONTH_NAMES = {
    "january": 1,
    "february": 2,
    "march": 3,
    "april": 4,
    "may": 5,
    "june": 6,
    "july": 7,
    "august": 8,
    "september": 9,
    "october": 10,
    "november": 11,
    "december": 12,
}

WEEKDAY_SHORT = {
    "Mon": 0,
    "Tue": 1,
    "Wed": 2,
    "Thu": 3,
    "Fri": 4,
    "Sat": 5,
    "Sun": 6,
}

# Comprehensive PDF abbreviation -> Canonical 73-Book Catholic Bible English Name
BOOK_ALIAS_MAP: Dict[str, str] = {
    "gen": "Genesis",
    "genesis": "Genesis",
    "ex": "Exodus",
    "exo": "Exodus",
    "exod": "Exodus",
    "exodus": "Exodus",
    "lev": "Leviticus",
    "leviticus": "Leviticus",
    "num": "Numbers",
    "numb": "Numbers",
    "numbers": "Numbers",
    "deut": "Deuteronomy",
    "duet": "Deuteronomy",
    "dt": "Deuteronomy",
    "deuteronomy": "Deuteronomy",
    "josh": "Joshua",
    "jos": "Joshua",
    "joshua": "Joshua",
    "judg": "Judges",
    "jdg": "Judges",
    "judges": "Judges",
    "ruth": "Ruth",
    "ru": "Ruth",
    "1 sam": "1 Samuel",
    "1sam": "1 Samuel",
    "1 samuel": "1 Samuel",
    "2 sam": "2 Samuel",
    "2sam": "2 Samuel",
    "2 samuel": "2 Samuel",
    "1 kgs": "1 Kings",
    "1kgs": "1 Kings",
    "1 kg": "1 Kings",
    "1 kings": "1 Kings",
    "2 kgs": "2 Kings",
    "2kgs": "2 Kings",
    "2 kg": "2 Kings",
    "2 kings": "2 Kings",
    "1 chr": "1 Chronicles",
    "1chr": "1 Chronicles",
    "1 chro": "1 Chronicles",
    "1 chron": "1 Chronicles",
    "1 chronicles": "1 Chronicles",
    "2 chr": "2 Chronicles",
    "2chr": "2 Chronicles",
    "2 chro": "2 Chronicles",
    "2 chron": "2 Chronicles",
    "2 chronicles": "2 Chronicles",
    "ezra": "Ezra",
    "ezr": "Ezra",
    "neh": "Nehemiah",
    "nehemiah": "Nehemiah",
    "tob": "Tobit",
    "tobit": "Tobit",
    "jdt": "Judith",
    "judith": "Judith",
    "esth": "Esther",
    "est": "Esther",
    "esther": "Esther",
    "1 macc": "1 Maccabees",
    "1macc": "1 Maccabees",
    "1 mac": "1 Maccabees",
    "1 maccabees": "1 Maccabees",
    "2 macc": "2 Maccabees",
    "2macc": "2 Maccabees",
    "2 mac": "2 Maccabees",
    "2 maccabees": "2 Maccabees",
    "job": "Job",
    "jb": "Job",
    "ps": "Psalms",
    "psa": "Psalms",
    "psalm": "Psalms",
    "psalms": "Psalms",
    "pro": "Proverbs",
    "prov": "Proverbs",
    "prv": "Proverbs",
    "proverbs": "Proverbs",
    "eccl": "Ecclesiastes",
    "ecc": "Ecclesiastes",
    "ecclesiastes": "Ecclesiastes",
    "qoh": "Ecclesiastes",
    "song": "Song of Solomon",
    "cant": "Song of Solomon",
    "song of songs": "Song of Solomon",
    "song of solomon": "Song of Solomon",
    "wis": "Wisdom",
    "wisd": "Wisdom",
    "wisdom": "Wisdom",
    "sir": "Sirach",
    "sirach": "Sirach",
    "ecclesiasticus": "Sirach",
    "is": "Isaiah",
    "isa": "Isaiah",
    "isaiah": "Isaiah",
    "jer": "Jeremiah",
    "jeremiah": "Jeremiah",
    "lam": "Lamentations",
    "lamentations": "Lamentations",
    "bar": "Baruch",
    "baruch": "Baruch",
    "ezek": "Ezekiel",
    "eze": "Ezekiel",
    "ezk": "Ezekiel",
    "ezekiel": "Ezekiel",
    "dan": "Daniel",
    "dn": "Daniel",
    "daniel": "Daniel",
    "hos": "Hosea",
    "hosea": "Hosea",
    "joel": "Joel",
    "jl": "Joel",
    "amos": "Amos",
    "am": "Amos",
    "obad": "Obadiah",
    "ob": "Obadiah",
    "obadiah": "Obadiah",
    "jonah": "Jonah",
    "jon": "Jonah",
    "mic": "Micah",
    "micah": "Micah",
    "nah": "Nahum",
    "nahum": "Nahum",
    "hab": "Habakkuk",
    "habakkuk": "Habakkuk",
    "zeph": "Zephaniah",
    "zep": "Zephaniah",
    "zephaniah": "Zephaniah",
    "hag": "Haggai",
    "haggai": "Haggai",
    "zech": "Zechariah",
    "zec": "Zechariah",
    "zechariah": "Zechariah",
    "mal": "Malachi",
    "malachi": "Malachi",
    "mt": "Matthew",
    "matt": "Matthew",
    "mat": "Matthew",
    "matthew": "Matthew",
    "mk": "Mark",
    "mrk": "Mark",
    "mark": "Mark",
    "lk": "Luke",
    "luk": "Luke",
    "luke": "Luke",
    "jn": "John",
    "jhn": "John",
    "john": "John",
    "acts": "Acts",
    "act": "Acts",
    "rom": "Romans",
    "rm": "Romans",
    "romans": "Romans",
    "1 cor": "1 Corinthians",
    "1cor": "1 Corinthians",
    "1 corinthians": "1 Corinthians",
    "2 cor": "2 Corinthians",
    "2cor": "2 Corinthians",
    "2 corinthians": "2 Corinthians",
    "gal": "Galatians",
    "galatians": "Galatians",
    "eph": "Ephesians",
    "ephesians": "Ephesians",
    "phil": "Philippians",
    "php": "Philippians",
    "philippians": "Philippians",
    "col": "Colossians",
    "colo": "Colossians",
    "colossians": "Colossians",
    "1 thess": "1 Thessalonians",
    "1thess": "1 Thessalonians",
    "1 thes": "1 Thessalonians",
    "1thes": "1 Thessalonians",
    "1 thessalonians": "1 Thessalonians",
    "2 thess": "2 Thessalonians",
    "2thess": "2 Thessalonians",
    "2 thes": "2 Thessalonians",
    "2thes": "2 Thessalonians",
    "2 thessalonians": "2 Thessalonians",
    "1 tim": "1 Timothy",
    "1tim": "1 Timothy",
    "1 timothy": "1 Timothy",
    "2 tim": "2 Timothy",
    "2tim": "2 Timothy",
    "2 timothy": "2 Timothy",
    "tit": "Titus",
    "titus": "Titus",
    "phlm": "Philemon",
    "phm": "Philemon",
    "philemon": "Philemon",
    "heb": "Hebrews",
    "hebrews": "Hebrews",
    "jas": "James",
    "jam": "James",
    "jm": "James",
    "james": "James",
    "1 pet": "1 Peter",
    "1pet": "1 Peter",
    "1 pt": "1 Peter",
    "1pt": "1 Peter",
    "1 peter": "1 Peter",
    "2 pet": "2 Peter",
    "2pet": "2 Peter",
    "2 pt": "2 Peter",
    "2pt": "2 Peter",
    "2 peter": "2 Peter",
    "1 jn": "1 John",
    "1jn": "1 John",
    "1 john": "1 John",
    "2 jn": "2 John",
    "2jn": "2 John",
    "2 john": "2 John",
    "3 jn": "3 John",
    "3jn": "3 John",
    "3 john": "3 John",
    "jude": "Jude",
    "jud": "Jude",
    "rev": "Revelation",
    "rv": "Revelation",
    "revelation": "Revelation",
}

GOSPEL_BOOKS = {"Matthew", "Mark", "Luke", "John"}
EPISTLE_BOOKS = {
    "Romans",
    "1 Corinthians",
    "2 Corinthians",
    "Galatians",
    "Ephesians",
    "Philippians",
    "Colossians",
    "1 Thessalonians",
    "2 Thessalonians",
    "1 Timothy",
    "2 Timothy",
    "Titus",
    "Philemon",
    "Hebrews",
    "James",
    "1 Peter",
    "2 Peter",
    "1 John",
    "2 John",
    "3 John",
    "Jude",
    "Revelation",
}

# Build regex matching any Bible book alias at the start of a reading line
_SORTED_ALIASES = sorted(BOOK_ALIAS_MAP.keys(), key=len, reverse=True)
_ALIAS_PATTERN = "|".join(re.escape(a).replace(r"\ ", r"\s+") for a in _SORTED_ALIASES)

# Matches: <Book> <chapter>:<verse-spec> [optional + <Book/chapter>:<verse-spec>] [optional (full range)] [theme]
READING_LINE_RE = re.compile(
    rf"^(?:Part\s+[IVX]+\s+)?(?P<book>{_ALIAS_PATTERN})\.?\s+"
    rf"(?P<spec>\d+\s*:\s*\d+[a-z]?"
    rf"(?:\s*[-–—]\s*\d+(?:\s*:\s*\d+)?[a-z]?"
    rf"|\s*,\s*\d+(?:\s*:\s*\d+)?[a-z]?(?:\s*[-–—]\s*\d+(?:\s*:\s*\d+)?[a-z]?)?"
    rf"|\s*\+\s*(?:(?:{_ALIAS_PATTERN})\.?\s+)?\d+\s*:\s*\d+[a-z]?(?:\s*[-–—]\s*\d+(?:\s*:\s*\d+)?[a-z]?)?(?:\s*,\s*\d+(?:\s*[-–—]\s*\d+)?[a-z]?)*"
    rf"|\s+or\s+(?:{_ALIAS_PATTERN})\.?\s+\d+\s*:\s*\d+[a-z]?(?:\s*[-–—]\s*\d+(?:\s*:\s*\d+)?[a-z]?)?"
    rf")*):?"
    rf"(?:\s*\((?P<paren>[^)]+)\))?"
    rf"(?:\s+(?P<theme>.*))?$",
    re.IGNORECASE,
)

# Single-chapter books like "Jude 1-25" or "Phlm 8-21"
SINGLE_CHAPTER_BOOKS = {"Obadiah", "Philemon", "2 John", "3 John", "Jude"}
SINGLE_CHAPTER_ALIASES = sorted(
    [k for k, v in BOOK_ALIAS_MAP.items() if v in SINGLE_CHAPTER_BOOKS],
    key=len,
    reverse=True,
)
_SINGLE_ALIAS_PATTERN = "|".join(re.escape(a).replace(r"\ ", r"\s+") for a in SINGLE_CHAPTER_ALIASES)
SINGLE_CHAPTER_RE = re.compile(
    rf"^(?P<book>{_SINGLE_ALIAS_PATTERN})\.?\s+"
    rf"(?P<spec>\d+[a-z]?(?:\s*[-–—]\s*\d+[a-z]?)?(?:\s*,\s*\d+[a-z]?(?:\s*[-–—]\s*\d+[a-z]?)?)*)"
    rf"(?:\s*\((?P<paren>[^)]+)\))?"
    rf"(?:\s+(?P<theme>.*))?$",
    re.IGNORECASE,
)

MONTH_HEADER_RE = re.compile(
    r"^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b",
    re.IGNORECASE,
)
DAY_HEADER_RE = re.compile(r"^(\d{1,2})\s+(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b(.*)$")

PAGE_CHROME_PATTERNS = [
    re.compile(r"^\d+\s+Syro-Malabar Liturgical Calendar", re.IGNORECASE),
    re.compile(r"^Syro-Malabar Liturgical Calendar", re.IGNORECASE),
    re.compile(r"^20\d{2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)", re.IGNORECASE),
    re.compile(r"^(January|February|March|April|May|June|July|August|September|October|November|December)$", re.IGNORECASE),
    re.compile(r"^\*{3,}$"),
]


def normalize_book(raw: str) -> str:
    key = re.sub(r"\s+", " ", raw.strip().rstrip(".")).lower()
    return BOOK_ALIAS_MAP[key]


def clean_spec(spec: str, canonical_book: str, is_single_chapter: bool = False) -> str:
    s = re.sub(r"\s+", " ", spec.strip())
    # Remove spaces around colons and hyphens
    s = re.sub(r"\s*:\s*", ":", s)
    s = re.sub(r"\s*[-–—]\s*", "–", s)
    s = re.sub(r"\s*,\s*", ", ", s)
    # Handle " or Book ..." alternatives cleanly (keep first canonical reading, note alt)
    if re.search(r"\s+or\s+", s, re.IGNORECASE):
        s = re.split(r"\s+or\s+", s, maxsplit=1, flags=re.IGNORECASE)[0].strip()
    # Normalize "+ Book" or "+ ch:v" compound references
    parts = [p.strip() for p in re.split(r"\s*\+\s*", s) if p.strip()]
    normalized_parts: List[str] = []
    for idx, part in enumerate(parts):
        if idx == 0:
            if is_single_chapter and ":" not in part:
                normalized_parts.append(f"{canonical_book} 1:{part}")
            else:
                normalized_parts.append(f"{canonical_book} {part}")
        else:
            # Check if part starts with another book name
            m = re.match(rf"^({_ALIAS_PATTERN})\.?\s+(.+)$", part, re.IGNORECASE)
            if m:
                b2 = normalize_book(m.group(1))
                normalized_parts.append(f"{b2} {m.group(2)}")
            else:
                normalized_parts.append(part)
    return "; ".join(normalized_parts)


def parse_reading_line(line: str) -> Optional[Dict[str, str]]:
    s = line.strip()
    m = READING_LINE_RE.match(s)
    is_single = False
    if not m:
        m = SINGLE_CHAPTER_RE.match(s)
        is_single = True
    if not m:
        return None
    book = normalize_book(m.group("book"))
    spec = m.group("spec")
    ref = clean_spec(spec, book, is_single_chapter=is_single)
    paren = (m.group("paren") or "").strip()
    theme = re.sub(r"\s+", " ", (m.group("theme") or "").strip())
    # Verified typographic erratum in 2026-2027 English Panchangam PDF (Aug 21, 2027):
    # "1 Thess 3:13-18 Do good to brothers" -> 1 Thess 3 ends at v.13; 2 Thess 3:13-18 is
    # "Brothers, do not grow weary in doing good."
    if ref == "1 Thessalonians 3:13–18" and "do good" in theme.lower():
        book = "2 Thessalonians"
        ref = "2 Thessalonians 3:13–18"
    # Clean obvious English grammar typos from printed PDF themes while preserving meaning
    theme_fixes = {
        "Everyone is a children of God in Jesus Christ.": "Everyone is a child of God in Jesus Christ.",
        "God created them as man and women.": "God created them as man and woman.",
        "The God’s servant will receive the rewards.": "God’s servant will receive the rewards.",
        "Zechariah did not believe the words of angel.": "Zechariah did not believe the words of the angel.",
    }
    theme = theme_fixes.get(theme, theme)
    return {
        "book": book,
        "reference": ref,
        "full_reference": paren,
        "theme": theme,
    }


def is_page_chrome(line: str) -> bool:
    s = line.strip()
    if not s:
        return True
    for pat in PAGE_CHROME_PATTERNS:
        if pat.match(s):
            return True
    return False


def classify_reading_block(items: List[Dict[str, str]]) -> Dict[str, Any]:
    """Map 2, 3, or 4 parsed readings into structured Qurbana lectionary slots."""
    readings: Dict[str, Dict[str, str]] = {}
    n = len(items)
    if n >= 4:
        # Standard 4-reading Syro-Malabar Qurbana (OT I, OT II, Epistle, Gospel)
        slot_specs = [
            ("old_testament_1", "Law / Old Testament I", items[0]),
            ("old_testament_2", "Prophets / Old Testament II", items[1]),
            ("epistle", "Apostle (Shliha)", items[2]),
            ("gospel", "Holy Gospel (Evangelion)", items[3]),
        ]
    elif n == 3:
        slot_specs = [
            ("old_testament_1", "Old Testament", items[0]),
            ("epistle", "Apostle (Shliha)", items[1]),
            ("gospel", "Holy Gospel (Evangelion)", items[2]),
        ]
    elif n == 2:
        # Standard Syro-Malabar ferial weekday (Epistle + Gospel)
        slot_specs = [
            ("epistle", "Apostle (Shliha)", items[0]),
            ("gospel", "Holy Gospel (Evangelion)", items[1]),
        ]
    elif n == 1:
        key = "gospel" if items[0]["book"] in GOSPEL_BOOKS else "epistle"
        label = "Holy Gospel (Evangelion)" if key == "gospel" else "Apostle (Shliha)"
        slot_specs = [(key, label, items[0])]
    else:
        return {}

    for key, label, item in slot_specs:
        entry: Dict[str, str] = {
            "label": label,
            "reference": item["reference"],
        }
        if item.get("theme"):
            entry["theme"] = item["theme"]
        if item.get("full_reference"):
            entry["full_reference"] = item["full_reference"]
        readings[key] = entry
    return readings


def parse_day_body(title_line: str, body_lines: List[str]) -> Dict[str, Any]:
    """Split a single day's text into primary readings, notes, and co-occurring feast sets."""
    has_cross_mark = "" in title_line
    clean_title = re.sub(r"", "", title_line).strip()
    clean_title = re.sub(r"\s+", " ", clean_title).rstrip(".")

    blocks: List[Dict[str, Any]] = [{"title": clean_title, "notes": [], "readings": []}]
    current = blocks[0]
    last_reading: Optional[Dict[str, str]] = None

    for raw_line in body_lines:
        line = raw_line.strip()
        if not line or is_page_chrome(line):
            continue
        if line.upper().startswith("SEASON OF "):
            # Everything after a SEASON OF ... banner is the seasonal essay for the NEXT day
            break

        parsed = parse_reading_line(line)
        if parsed:
            current["readings"].append(parsed)
            last_reading = parsed
            continue

        # Continuation of a reading's theme wrapped across lines?
        # Heuristic: if we already have a reading and this line starts with a lowercase letter
        # or short continuation phrase (not a feast title), append to theme.
        if last_reading is not None:
            is_or_divider = line.lower() == "or"
            if is_or_divider:
                new_block = {"title": f"{current['title']} (Alternate)", "notes": [], "readings": []}
                blocks.append(new_block)
                current = new_block
                last_reading = None
                continue

            # If current block already ended with a Gospel (Matthew/Mark/Luke/John) or has 4 readings,
            # a new Capitalized line is a secondary feast / commemoration heading!
            block_complete = (
                len(current["readings"]) >= 4
                or (len(current["readings"]) >= 2 and current["readings"][-1]["book"] in GOSPEL_BOOKS)
            )
            if not block_complete:
                # Wrapped theme line on an in-progress reading
                if line[0].islower() or (last_reading["theme"] and not last_reading["theme"].endswith(".")):
                    last_reading["theme"] = (last_reading["theme"] + " " + line).strip()
                    continue
            else:
                # Could still be a wrapped theme of the final Gospel reading!
                if line[0].islower() or (
                    last_reading["theme"]
                    and not last_reading["theme"].endswith((".", "?", "!"))
                    and not re.match(
                        r"^(Saint|St\.|Feast|Blessed|Bl\.|Mar\s|Holy|New Year|End of|First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Our Lady|Venerable|Servant|World|National|Day of|Commemoration|Death|Episcopal|Patron|Ordination|The\s)",
                        line,
                    )
                ):
                    last_reading["theme"] = (last_reading["theme"] + " " + line).strip()
                    continue

                # Start a new secondary feast / commemoration block
                new_block = {"title": line.rstrip("."), "notes": [], "readings": []}
                blocks.append(new_block)
                current = new_block
                last_reading = None
                continue

        # Otherwise it's a liturgical rubric / biographical note before the readings of current block
        if not current["readings"]:
            # If the current block is a secondary feast whose title is actually a note (e.g. Patron's day / Death anniversary)
            current["notes"].append(line)
        else:
            current["notes"].append(line)

    primary = blocks[0]
    alternate_sets: List[Dict[str, Any]] = []
    extra_notes: List[str] = list(primary["notes"])

    for blk in blocks[1:]:
        if blk["readings"]:
            alternate_sets.append(
                {
                    "title": blk["title"],
                    "notes": " ".join(blk["notes"]).strip(),
                    "readings": classify_reading_block(blk["readings"]),
                }
            )
        else:
            # Pure commemoration/rubric without separate readings
            extra_notes.append(blk["title"])
            extra_notes.extend(blk["notes"])

    return {
        "liturgical_title_en": primary["title"],
        "is_solemnity_cross": has_cross_mark,
        "readings": classify_reading_block(primary["readings"]),
        "alternate_reading_sets": alternate_sets,
        "rubric_notes": " ".join(extra_notes).strip(),
    }


def parse_panchangam_pdf(pdf_path: Path) -> Dict[str, Dict[str, Any]]:
    reader = PdfReader(str(pdf_path))
    source_title = "Syro-Malabar Liturgical Calendar (First Set) 2026-2027"
    source_publisher = "Commission for Liturgy, Syro-Malabar Major Archiepiscopal Curia, Mount St. Thomas"

    # Extract title from page 1 if available
    p1 = (reader.pages[0].extract_text() or "").strip()
    m_yr = re.search(r"(20\d{2}\s*[-–]\s*20\d{2})", p1)
    if m_yr:
        yr_span = re.sub(r"\s+", "", m_yr.group(1).replace("–", "-"))
        source_title = f"Syro-Malabar Liturgical Calendar (First Set) {yr_span}"

    # Collect calendar lines from page 9 up to Appendix I
    current_year: Optional[int] = None
    current_month: Optional[int] = None
    days_raw: List[Tuple[date, str, List[str]]] = []
    active_day: Optional[Tuple[date, str, List[str]]] = None

    for page_idx in range(8, len(reader.pages)):
        text = reader.pages[page_idx].extract_text() or ""
        if re.search(r"^\s*Appendix\s+I\b", text, re.MULTILINE):
            break

        for raw_line in text.splitlines():
            line = raw_line.strip()
            if not line or is_page_chrome(line):
                continue

            # Check month header (e.g. "November 2026", "January 2027")
            m_mon = MONTH_HEADER_RE.match(line)
            if m_mon:
                current_month = MONTH_NAMES[m_mon.group(1).lower()]
                current_year = int(m_mon.group(2))
                continue

            # Check day header (e.g. "27 Sun   First Sunday of Nativity")
            m_day = DAY_HEADER_RE.match(line)
            if m_day and current_year and current_month:
                day_num = int(m_day.group(1))
                wday_str = m_day.group(2)
                rest = m_day.group(3).strip()
                try:
                    cand = date(current_year, current_month, day_num)
                except ValueError:
                    cand = None
                if cand and cand.weekday() == WEEKDAY_SHORT[wday_str]:
                    if active_day is not None:
                        days_raw.append(active_day)
                    active_day = (cand, rest, [])
                    continue

            if active_day is not None:
                active_day[2].append(line)

    if active_day is not None:
        days_raw.append(active_day)

    parsed_days: Dict[str, Dict[str, Any]] = {}
    for d, title_line, body_lines in days_raw:
        entry = parse_day_body(title_line, body_lines)
        entry["date"] = d.isoformat()
        entry["weekday"] = d.strftime("%A")
        entry["source_title"] = source_title
        entry["source_publisher"] = source_publisher
        entry["source_file"] = pdf_path.name
        parsed_days[d.isoformat()] = entry

    return parsed_days


def build_cycle_index(official_days: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    """
    Derive a reusable First-Set liturgical cycle lookup from the official
    Panchangam days so dates outside the PDF window (Jan-Nov 2026, 2028+)
    automatically use official Synod readings.
    """
    seasonal_slots: Dict[str, Dict[str, Any]] = {}
    fixed_feasts: Dict[str, Dict[str, Any]] = {}
    movable_feasts: Dict[str, Dict[str, Any]] = {}

    anchors_cache: Dict[int, Dict[str, date]] = {}

    for iso, entry in sorted(official_days.items()):
        d = date.fromisoformat(iso)
        if d.year not in anchors_cache:
            anchors_cache[d.year] = build_year_anchors(d.year)
        anchors = anchors_cache[d.year]
        season_id, week_num = resolve_season_and_week(d, anchors)
        weekday = d.strftime("%A")

        readings = entry.get("readings") or {}
        if not readings:
            continue

        # 1. Record movable feasts
        movable = resolve_movable_special(d, anchors)
        if movable:
            m_key = movable[4]
            if m_key not in movable_feasts:
                movable_feasts[m_key] = {
                    "liturgical_title_en": entry["liturgical_title_en"],
                    "readings": readings,
                    "alternate_reading_sets": entry.get("alternate_reading_sets", []),
                    "reference_date": iso,
                }

        # 2. Record seasonal slot (season_id|week_number|weekday)
        slot_key = f"{season_id}|{week_num}|{weekday}"
        # Prefer pure seasonal days (not overwritten by a fixed solemnity like Christmas/Epiphany)
        if slot_key not in seasonal_slots or not entry.get("is_solemnity_cross"):
            if slot_key not in seasonal_slots:
                seasonal_slots[slot_key] = {
                    "liturgical_title_en": entry["liturgical_title_en"],
                    "readings": readings,
                    "reference_date": iso,
                }

        # 3. Record fixed feast readings by MM-DD
        mmdd = f"{d.month:02d}-{d.day:02d}"
        if entry.get("is_solemnity_cross") and weekday != "Sunday" and not movable:
            fixed_feasts[mmdd] = {
                "liturgical_title_en": entry["liturgical_title_en"],
                "readings": readings,
                "alternate_reading_sets": entry.get("alternate_reading_sets", []),
                "reference_date": iso,
            }
        elif entry.get("alternate_reading_sets"):
            # Preserve fixed-date feast commemorations (e.g. Dec 28 Holy Childhood, Jul 3 Dukrana, Aug 15 Assumption)
            if mmdd not in fixed_feasts:
                fixed_feasts[mmdd] = {
                    "alternate_reading_sets": entry["alternate_reading_sets"],
                    "reference_date": iso,
                }

    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Derived automatically from Official Syro-Malabar Liturgical Calendar (First Set) PDFs",
        "seasonal_slot_count": len(seasonal_slots),
        "fixed_feast_count": len(fixed_feasts),
        "movable_feast_count": len(movable_feasts),
        "seasonal_slots": seasonal_slots,
        "fixed_feasts": fixed_feasts,
        "movable_feasts": movable_feasts,
    }


def fetch_latest_official_pdfs() -> int:
    """Check syromalabarliturgy.org/liturgical_texts for official English Panchangam PDFs."""
    SOURCES_DIR.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(LITURGICAL_TEXTS_URL, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    urls = sorted(
        set(
            re.findall(
                r'https?://[^\s"\']+english-panchangam[^\s"\']*\.pdf',
                html,
                re.IGNORECASE,
            )
        )
    )
    downloaded = 0
    for url in urls:
        m = re.search(r"(20\d{2})", url)
        yr = int(m.group(1)) if m else 2027
        target = SOURCES_DIR / f"{yr - 1}-{yr}-english-panchangam.pdf"
        if not target.exists():
            data = urllib.request.urlopen(
                urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}),
                timeout=30,
            ).read()
            target.write_bytes(data)
            print(f"[fetch] Downloaded {target.name} ({len(data):,} bytes) from {url}")
            downloaded += 1
        else:
            print(f"[fetch] Already have {target.name}")
    return downloaded


def main() -> int:
    parser = argparse.ArgumentParser(description="Import official Syro-Malabar Panchangam PDFs.")
    parser.add_argument(
        "--fetch-latest",
        action="store_true",
        help="Check syromalabarliturgy.org for new annual English Panchangam PDFs first",
    )
    args = parser.parse_args()

    if args.fetch_latest:
        fetch_latest_official_pdfs()

    pdf_files = sorted(SOURCES_DIR.glob("*.pdf"))
    if not pdf_files:
        print(f"[ERROR] No official Panchangam PDFs found in {SOURCES_DIR}", file=sys.stderr)
        return 1

    all_days: Dict[str, Dict[str, Any]] = {}
    for pdf in pdf_files:
        parsed = parse_panchangam_pdf(pdf)
        print(f"[import] {pdf.name}: extracted {len(parsed)} official days")
        all_days.update(parsed)

    empty_days = [k for k, v in all_days.items() if not v.get("readings")]
    print(f"[import] Total official days: {len(all_days)} (days without readings: {len(empty_days)})")
    if empty_days:
        print(f"[import] Sample days without readings: {empty_days[:10]}")

    OUT_DAYS_PATH.write_text(
        json.dumps(
            {
                "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "day_count": len(all_days),
                "date_range": [min(all_days.keys()), max(all_days.keys())] if all_days else [],
                "days": dict(sorted(all_days.items())),
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    cycle_index = build_cycle_index(all_days)
    OUT_CYCLE_PATH.write_text(
        json.dumps(cycle_index, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"[import] Wrote {OUT_DAYS_PATH.name} ({len(all_days)} days) & "
        f"{OUT_CYCLE_PATH.name} ({cycle_index['seasonal_slot_count']} seasonal slots, "
        f"{cycle_index['fixed_feast_count']} fixed feasts, {cycle_index['movable_feast_count']} movable feasts)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
