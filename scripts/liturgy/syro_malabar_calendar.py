"""
Syro-Malabar Liturgical Calendar Engine (East Syriac / Saint Thomas Christian Rite).

Computes movable feasts anchored to Easter (Qyamta) and fixed liturgical boundaries
for any Gregorian year, mapping every calendar day to its authentic Syro-Malabar
season, week number, feast commemorations, obligation status, and fasting observance.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from typing import Dict, List, Optional, Tuple


SEASON_CATALOG: List[Dict[str, str]] = [
    {
        "id": "subara",
        "name_en": "Subara (Annunciation)",
        "name_ml": "സുബാറ (മംഗളവാർത്താക്കാലം)",
        "theme_color": "#5B2C6F",
        "badge_bg": "#F5EEF8",
        "badge_text": "#5B2C6F",
        "description": "Four weeks of joyful expectation preparing for the Nativity of Our Lord, accompanied by the 25-Day Nativity Fast (Irupathianchu Nombu).",
    },
    {
        "id": "yalda",
        "name_en": "Yalda (Nativity)",
        "name_ml": "യൽദാ (പിറവിക്കാലം)",
        "theme_color": "#7A5616",
        "badge_bg": "#FEF9E7",
        "badge_text": "#7A5616",
        "description": "Celebration of the Incarnation and Birth of Our Lord Jesus Christ from December 25 until the Eve of Denha (Epiphany).",
    },
    {
        "id": "denha",
        "name_en": "Denha (Epiphany)",
        "name_ml": "ദനഹാക്കാലം",
        "theme_color": "#1B4F72",
        "badge_bg": "#EBF5FB",
        "badge_text": "#1B4F72",
        "description": "Season of the Manifestation and Baptism of Christ in the Jordan (Jan 6), including the Three-Day Fast of Nineveh (Moonnu Nombu).",
    },
    {
        "id": "sawma-rabba",
        "name_en": "Sawma Rabba (Great Fast)",
        "name_ml": "വലിയ നോമ്പ്",
        "theme_color": "#6C3483",
        "badge_bg": "#F4ECF7",
        "badge_text": "#6C3483",
        "description": "Fifty days of prayer, repentance, almsgiving, and abstinence leading through Oshana (Palm Sunday) and Pesaha to the glorious Resurrection.",
    },
    {
        "id": "qyamta",
        "name_en": "Qyamta (Resurrection)",
        "name_ml": "ഉയിർപ്പുകാലം",
        "theme_color": "#7D6608",
        "badge_bg": "#FEF9E7",
        "badge_text": "#7D6608",
        "description": "Fifty days of Paschal joy from Easter Sunday through New Sunday (St. Thomas) and the Ascension to the Feast of Pentecost.",
    },
    {
        "id": "slihe",
        "name_en": "Slihe (Apostles)",
        "name_ml": "ശ്ലീഹാക്കാലം",
        "theme_color": "#8C1D2C",
        "badge_bg": "#FDEDEC",
        "badge_text": "#8C1D2C",
        "description": "Seven weeks beginning on Pentecost Sunday celebrating the Holy Spirit's mission through the Apostles, highlighted by Dukrana (July 3).",
    },
    {
        "id": "qaita",
        "name_en": "Qaita (Summer)",
        "name_ml": "കൈത്താക്കാലം",
        "theme_color": "#1E6B43",
        "badge_bg": "#E9F7EF",
        "badge_text": "#1E6B43",
        "description": "Seven weeks of spiritual harvest and growth of the Church, encompassing the Feast of St. Alphonsa (July 28) and the Assumption (Aug 15).",
    },
    {
        "id": "eliya-sliba-muse",
        "name_en": "Eliya–Sliba–Muse (Elijah–Cross–Moses)",
        "name_ml": "ഏലിയാ-സ്ലീവാ-മൂശ",
        "theme_color": "#873600",
        "badge_bg": "#FDF2E9",
        "badge_text": "#873600",
        "description": "Season contemplating the eschatological triumph of the Holy Cross (Sliba, Sep 14) flanked by the Law (Moses) and Prophets (Elijah).",
    },
    {
        "id": "qudash-edta",
        "name_en": "Qudash Edta (Dedication of the Church)",
        "name_ml": "പള്ളിക്കൂദാശക്കാലം",
        "theme_color": "#1E3A5F",
        "badge_bg": "#EEF3F8",
        "badge_text": "#1E3A5F",
        "description": "Four final weeks of the liturgical cycle celebrating Christ's Bride, the Church, crowned in heavenly glory.",
    },
]

SEASON_BY_ID: Dict[str, Dict[str, str]] = {s["id"]: s for s in SEASON_CATALOG}


@dataclass(frozen=True)
class YearAnchors:
    year: int
    easter: date
    peturta_sunday: date       # First Sunday of Sawma Rabba (49 days before Easter)
    ash_monday: date           # First weekday of Great Fast (48 days before Easter)
    nineveh_monday: date       # Ba'utha d'Ninwaye start (21 days before Ash Monday)
    lazarus_friday: date       # Friday before Palm Sunday (9 days before Easter)
    oshana_sunday: date        # Palm Sunday (7 days before Easter)
    pesaha_thursday: date      # Maundy / Pesaha Thursday (3 days before Easter)
    passion_friday: date       # Good Friday (2 days before Easter)
    great_saturday: date       # Holy Saturday (1 day before Easter)
    new_sunday: date           # Puthunjayar / St. Thomas Sunday (7 days after Easter)
    ascension_thursday: date   # 39 days after Easter
    pentecost_sunday: date     # Start of Slihe (49 days after Easter)
    qaita_start: date          # 49 days after Pentecost (7 weeks of Slihe)
    eliya_start: date          # 49 days after Qaita start (7 weeks of Qaita)
    qudash_edta_start: date    # 4 Sundays before Subara
    subara_start: date         # 4th Sunday before Dec 25 (Nov 27 - Dec 3)


def compute_easter(year: int) -> date:
    """Anonymous Gregorian algorithm for Easter Sunday."""
    a = year % 19
    b = year // 100
    c = year % 100
    d = b // 4
    e = b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i = c // 4
    k = c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    month = (h + l - 7 * m + 114) // 31
    day = ((h + l - 7 * m + 114) % 31) + 1
    return date(year, month, day)


def compute_subara_start(year: int) -> date:
    """First Sunday of Subara: the 4th Sunday before Dec 25 (falls Nov 27 - Dec 3)."""
    christmas = date(year, 12, 25)
    # Python weekday(): Mon=0 ... Sun=6. Convert to days since previous Sunday (1..7)
    days_since_sunday = (christmas.weekday() + 1) % 7
    if days_since_sunday == 0:
        # When Dec 25 is Sunday, 4th Sunday before is Nov 27 (28 days prior)
        return christmas - timedelta(days=28)
    fourth_sunday_before = christmas - timedelta(days=days_since_sunday + 21)
    return fourth_sunday_before


def build_year_anchors(year: int) -> YearAnchors:
    easter = compute_easter(year)
    peturta_sunday = easter - timedelta(days=49)
    ash_monday = easter - timedelta(days=48)
    nineveh_monday = ash_monday - timedelta(days=21)
    lazarus_friday = easter - timedelta(days=9)
    oshana_sunday = easter - timedelta(days=7)
    pesaha_thursday = easter - timedelta(days=3)
    passion_friday = easter - timedelta(days=2)
    great_saturday = easter - timedelta(days=1)
    new_sunday = easter + timedelta(days=7)
    ascension_thursday = easter + timedelta(days=39)
    pentecost_sunday = easter + timedelta(days=49)
    qaita_start = pentecost_sunday + timedelta(days=49)
    eliya_start = qaita_start + timedelta(days=49)
    subara_start = compute_subara_start(year)
    qudash_edta_start = subara_start - timedelta(days=28)

    return YearAnchors(
        year=year,
        easter=easter,
        peturta_sunday=peturta_sunday,
        ash_monday=ash_monday,
        nineveh_monday=nineveh_monday,
        lazarus_friday=lazarus_friday,
        oshana_sunday=oshana_sunday,
        pesaha_thursday=pesaha_thursday,
        passion_friday=passion_friday,
        great_saturday=great_saturday,
        new_sunday=new_sunday,
        ascension_thursday=ascension_thursday,
        pentecost_sunday=pentecost_sunday,
        qaita_start=qaita_start,
        eliya_start=eliya_start,
        qudash_edta_start=qudash_edta_start,
        subara_start=subara_start,
    )


# Fixed Syro-Malabar Solemnities, Feasts & Memorials: (month, day) -> (rank, obligation, name_en, name_ml, key)
FIXED_FEASTS: Dict[Tuple[int, int], Tuple[str, bool, str, str, str]] = {
    (1, 1): ("feast", False, "Naming & Circumcision of Our Lord / Mary, Mother of God", "കർത്താവിന്റെ നാമകരണ തിരുനാൾ", "jan_01"),
    (1, 3): ("memorial", False, "St. Kuriakose Elias Chavara", "വി. കുര്യാക്കോസ് ഏലിയാസ് ചാവറ", "chavara"),
    (1, 6): ("solemnity", True, "Denha — Epiphany & Baptism of Our Lord", "ദനഹാ തിരുനാൾ (കർത്താവിന്റെ മാമ്മോദീസ)", "denha"),
    (2, 2): ("feast", False, "Presentation of Our Lord in the Temple", "കർത്താവിന്റെ ദേവാലയ സമർപ്പണം", "presentation"),
    (2, 25): ("memorial", False, "Bl. Rani Maria Vattalil", "വാഴ്ത്തപ്പെട്ട റാണി മരിയ", "rani_maria"),
    (3, 19): ("solemnity", False, "Marauseph — St. Joseph, Spouse of the Blessed Virgin Mary", "മാർ യൗസേപ്പ് പിതാവിന്റെ തിരുനാൾ", "st_joseph"),
    (3, 25): ("solemnity", False, "Annunciation to the Blessed Virgin Mary", "പരിശുദ്ധ ദൈവമാതാവിന്റെ മംഗളവാർത്ത തിരുനാൾ", "annunciation"),
    (4, 23): ("memorial", False, "St. George, Martyr", "വി. ഗീവർഗീസ് സഹദാ", "st_george"),
    (6, 8): ("memorial", False, "St. Mariam Thresia Chiramel", "വി. മറിയം ത്രേസ്യ", "mariam_thresia"),
    (6, 24): ("feast", False, "Nativity of St. John the Baptist", "വി. സ്നാപകയോഹന്നാന്റെ ജനനം", "john_baptist"),
    (6, 29): ("solemnity", False, "Sts. Peter and Paul, Apostles", "വി. പത്രോസ്-പൗലോസ് ശ്ലീഹന്മാർ", "peter_paul"),
    (7, 3): ("solemnity", True, "Dukrana — Martyrdom of St. Thomas the Apostle, Father in Faith", "ദുക്റാന തിരുനാൾ (മാർ തോമാശ്ലീഹാ)", "dukrana"),
    (7, 28): ("solemnity", False, "St. Alphonsa of the Immaculate Conception", "വി. അൽഫോൻസാമ്മയുടെ തിരുനാൾ", "st_alphonsa"),
    (8, 6): ("feast", False, "Transfiguration of Our Lord", "കർത്താവിന്റെ രൂപാന്തരീകരണ തിരുനാൾ", "transfiguration"),
    (8, 15): ("solemnity", True, "Shunoyo — Assumption of the Blessed Virgin Mary (Parish Patroness)", "പരിശുദ്ധ ദൈവമാതാവിന്റെ സ്വർഗ്ഗാരോപണ തിരുനാൾ", "assumption"),
    (8, 29): ("memorial", False, "St. Euphrasia Eluvathingal (Evuprasiamma)", "വി. എവുപ്രാസ്യമ്മ", "euphrasia"),
    (9, 8): ("solemnity", False, "Nativity of the Blessed Virgin Mary", "പരിശുദ്ധ ദൈവമാതാവിന്റെ പിറവി തിരുനാൾ", "bvm_nativity"),
    (9, 14): ("solemnity", False, "Exaltation of the Glorious & Life-Giving Cross (Sliba)", "വിശുദ്ധ കുരിശിന്റെ പുകഴ്ചയുടെ തിരുനാൾ", "holy_cross"),
    (10, 1): ("memorial", False, "St. Thérèse of Lisieux (Little Flower)", "വി. കൊച്ചുത്രേസ്യ", "little_flower"),
    (11, 1): ("feast", False, "All Saints", "സകല വിശുദ്ധരുടെ തിരുനാൾ", "all_saints"),
    (11, 2): ("memorial", False, "Commemoration of All the Faithful Departed", "സകല മരിച്ചവരുടെയും ഓർമ്മ", "all_souls"),
    (11, 21): ("memorial", False, "Presentation of the Blessed Virgin Mary", "പരിശുദ്ധ കന്യകാമറിയത്തിന്റെ സമർപ്പണം", "bvm_presentation"),
    (12, 8): ("solemnity", False, "Immaculate Conception of the Blessed Virgin Mary", "പരിശുദ്ധ മറിയത്തിന്റെ അമലോത്ഭവ തിരുനാൾ", "immaculate_conception"),
    (12, 18): ("memorial", False, "Bl. Augustine Thevarparampil (Kunjachan)", "വാഴ്ത്തപ്പെട്ട കുഞ്ഞച്ചൻ", "kunjachan"),
    (12, 25): ("solemnity", True, "Yalda — Nativity of Our Lord and Savior Jesus Christ", "കർത്താവിന്റെ പിറവി തിരുനാൾ (ക്രിസ്മസ്)", "christmas"),
    (12, 26): ("feast", False, "Praise of the Mother of God / St. Stephen, Protomartyr", "ദൈവമാതാവിന്റെ പുകഴ്ച / വി. എസ്തപ്പാനോസ് സഹദാ", "dec_26"),
    (12, 27): ("memorial", False, "St. John the Apostle & Evangelist", "വി. യോഹന്നാൻ ശ്ലീഹാ", "st_john"),
    (12, 28): ("memorial", False, "Holy Innocents, Martyrs of Bethlehem", "ബെത്ലഹേമിലെ കുഞ്ഞിസഹദന്മാർ", "holy_innocents"),
}


ORDINAL_EN = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"]
ORDINAL_ML = ["ഒന്നാം", "രണ്ടാം", "മൂന്നാം", "നാലാം", "അഞ്ചാം", "ആറാം", "ഏഴാം", "എട്ടാം", "ഒമ്പതാം", "പത്താം", "പതിനൊന്നാം", "പന്ത്രണ്ടാം"]
WEEKDAY_ML = {
    "Sunday": "ഞായർ",
    "Monday": "തിങ്കൾ",
    "Tuesday": "ചൊവ്വ",
    "Wednesday": "ബുധൻ",
    "Thursday": "വ്യാഴം",
    "Friday": "വെള്ളി",
    "Saturday": "ശനി",
}


def resolve_season_and_week(d: date, anchors: YearAnchors) -> Tuple[str, int]:
    """Map any date in `anchors.year` to (season_id, 1-based week_number)."""
    year = anchors.year
    if d <= date(year, 1, 5):
        # Continuation of Yalda from Dec 25 of previous year
        prev_christmas = date(year - 1, 12, 25)
        week_num = ((d - prev_christmas).days // 7) + 1
        return ("yalda", min(max(week_num, 1), 2))

    if d < anchors.peturta_sunday:
        jan6 = date(year, 1, 6)
        # First Sunday on or after Jan 6 starts Week 1; days Jan 6..first Sat are Week 1
        first_sun_offset = (6 - jan6.weekday()) % 7
        first_sun = jan6 + timedelta(days=first_sun_offset)
        if d < first_sun:
            return ("denha", 1)
        week_num = ((d - first_sun).days // 7) + 1
        return ("denha", min(max(week_num, 1), 10))

    if d < anchors.easter:
        week_num = ((d - anchors.peturta_sunday).days // 7) + 1
        return ("sawma-rabba", min(max(week_num, 1), 7))

    if d < anchors.pentecost_sunday:
        week_num = ((d - anchors.easter).days // 7) + 1
        return ("qyamta", min(max(week_num, 1), 7))

    if d < anchors.qaita_start:
        week_num = ((d - anchors.pentecost_sunday).days // 7) + 1
        return ("slihe", min(max(week_num, 1), 7))

    if d < anchors.eliya_start:
        week_num = ((d - anchors.qaita_start).days // 7) + 1
        return ("qaita", min(max(week_num, 1), 7))

    if d < anchors.qudash_edta_start:
        week_num = ((d - anchors.eliya_start).days // 7) + 1
        return ("eliya-sliba-muse", min(max(week_num, 1), 12))

    if d < anchors.subara_start:
        week_num = ((d - anchors.qudash_edta_start).days // 7) + 1
        return ("qudash-edta", min(max(week_num, 1), 4))

    if d < date(year, 12, 25):
        week_num = ((d - anchors.subara_start).days // 7) + 1
        return ("subara", min(max(week_num, 1), 4))

    week_num = ((d - date(year, 12, 25)).days // 7) + 1
    return ("yalda", min(max(week_num, 1), 2))


def resolve_movable_special(d: date, anchors: YearAnchors) -> Optional[Tuple[str, bool, str, str, str]]:
    """Return (rank, obligation, title_en, title_ml, key) for movable solemnities/feasts."""
    if d == anchors.nineveh_monday:
        return ("memorial", False, "Three-Day Fast of Nineveh — Day 1 (Ba'utha d'Ninwaye)", "മൂന്നുനോമ്പ് — ഒന്നാം ദിവസം", "nineveh_1")
    if d == anchors.nineveh_monday + timedelta(days=1):
        return ("memorial", False, "Three-Day Fast of Nineveh — Day 2", "മൂന്നുനോമ്പ് — രണ്ടാം ദിവസം", "nineveh_2")
    if d == anchors.nineveh_monday + timedelta(days=2):
        return ("feast", False, "Three-Day Fast of Nineveh — Day 3 (Thanksgiving)", "മൂന്നുനോമ്പ് — മൂന്നാം ദിവസം", "nineveh_3")
    if d == anchors.peturta_sunday:
        return ("sunday", True, "Peturta Sunday — Entrance into the Great Fast", "പേത്തുർത്താ ഞായർ (വലിയ നോമ്പാരംഭം)", "peturta")
    if d == anchors.ash_monday:
        return ("feast", False, "Clean / Ash Monday — Beginning of the Great Fast", "വലിയ നോമ്പ് ആരംഭ തിങ്കൾ (വിഭൂതി തിങ്കൾ)", "ash_monday")
    if d == anchors.lazarus_friday:
        return ("feast", False, "Friday of Lazarus (fortieth day of Great Fast)", "ലാസറിന്റെ വെള്ളി (നാൽപ്പതാം വെള്ളി)", "lazarus_friday")
    if d == anchors.oshana_sunday:
        return ("solemnity", True, "Oshana Sunday (Palm Sunday)", "ഓശാന ഞായർ", "oshana")
    if d == anchors.pesaha_thursday:
        return ("solemnity", False, "Pesaha Thursday — Institution of the Holy Qurbana", "പെസഹാ വ്യാഴം", "pesaha")
    if d == anchors.passion_friday:
        return ("solemnity", False, "Passion Friday (Good Friday)", "ദുഃഖവെള്ളി (പീഡാനുഭവ വെള്ളി)", "passion_friday")
    if d == anchors.great_saturday:
        return ("feast", False, "Great Saturday of Light", "വലിയ ശനി", "great_saturday")
    if d == anchors.easter:
        return ("solemnity", True, "Qyamta — Glorious Resurrection of Our Lord (Easter)", "ഉയിർപ്പു തിരുനാൾ (ഈസ്റ്റർ)", "easter")
    if d == anchors.new_sunday:
        return ("solemnity", True, "New Sunday (Puthunjayar) — Profession of St. Thomas", "പുതുഞായർ (മാർ തോമാശ്ലീഹായുടെ വിശ്വാസപ്രഖ്യാപനം)", "new_sunday")
    if d == anchors.ascension_thursday:
        return ("solemnity", True, "Ascension of Our Lord into Heaven", "കർത്താവിന്റെ സ്വർഗ്ഗാരോഹണ തിരുനാൾ", "ascension")
    if d == anchors.pentecost_sunday:
        return ("solemnity", True, "Feast of Pentecost — Descent of the Holy Spirit", "പന്തക്കുസ്താ തിരുനാൾ", "pentecost")
    if d == anchors.pentecost_sunday + timedelta(days=5):
        return ("feast", False, "Friday of Gold — First Apostolic Miracle", "സ്വർണ്ണവെള്ളി", "friday_of_gold")
    return None


def resolve_fasting(d: date, season_id: str, anchors: YearAnchors) -> Tuple[str, str]:
    """Return (fasting_code, human_readable_label) according to Syro-Malabar discipline."""
    if d in (anchors.ash_monday, anchors.passion_friday):
        return ("obligatory_fast_and_abstinence", "Obligatory Fast & Abstinence")
    if anchors.nineveh_monday <= d <= anchors.nineveh_monday + timedelta(days=2):
        return ("nineveh_fast", "Three-Day Fast of Nineveh (Moonnu Nombu)")
    if anchors.ash_monday < d <= anchors.great_saturday:
        return ("lenten_fast", "50-Day Great Fast Abstinence (Sawma Rabba)")
    if date(d.year, 8, 1) <= d <= date(d.year, 8, 14):
        return ("marian_fast", "15-Day Shunoyo Marian Fast (Pathinanchu Nombu)")
    if date(d.year, 9, 1) <= d <= date(d.year, 9, 7):
        return ("marian_fast", "8-Day Nativity of Mary Fast (Ettunombu)")
    if date(d.year, 12, 1) <= d <= date(d.year, 12, 24):
        return ("advent_fast", "25-Day Nativity Fast (Irupathianchu Nombu)")
    if d.weekday() == 4 and season_id not in ("yalda", "qyamta"):
        # Friday abstinence outside Nativity & Resurrection octaves/seasons
        fixed = FIXED_FEASTS.get((d.month, d.day))
        if not (fixed and fixed[0] == "solemnity"):
            return ("friday_abstinence", "Friday Abstinence")
    return ("none", "No Fast")
