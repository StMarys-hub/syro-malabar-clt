"""
Authentic Syro-Malabar Lectionary Readings Dataset.

Maps special feasts, Sunday propers across all 9 liturgical seasons, and seasonal
ferial cycles (Monday–Saturday) to the 4-part Syro-Malabar Qurbana Lectionary:
  1. old_testament_1 (Law / Pentateuch or Historical Books — Oraytha)
  2. old_testament_2 (Prophets — Nebiye)
  3. epistle         (Apostle — Shliha)
  4. gospel          (Holy Gospel — Evangelion)
"""

from __future__ import annotations

from typing import Dict, Tuple

ReadingQuad = Tuple[str, str, str, str]  # (ot1, ot2, epistle, gospel)


SPECIAL_FEAST_READINGS: Dict[str, Tuple[ReadingQuad, str]] = {
    "christmas": (
        ("Isaiah 7:10–16", "Micah 5:2–5", "Galatians 3:15–4:7", "Luke 2:1–20"),
        "Solemnity of Yalda (Nativity of Our Lord) — Huthamo and Qurbana of the Incarnation.",
    ),
    "dec_26": (
        ("Exodus 3:1–6", "Isaiah 11:1–5", "Acts 6:8–7:2, 54–60", "Matthew 2:13–23"),
        "Commemoration of the Praise of the Mother of God and St. Stephen, Protomartyr.",
    ),
    "st_john": (
        ("Genesis 1:1–5", "Proverbs 8:22–31", "1 John 1:1–10", "John 21:20–25"),
        "Commemoration of St. John the Apostle and Evangelist.",
    ),
    "holy_innocents": (
        ("Exodus 1:15–22", "Jeremiah 31:15–17", "Hebrews 11:32–40", "Matthew 2:13–18"),
        "Commemoration of the Holy Innocents of Bethlehem.",
    ),
    "jan_01": (
        ("Genesis 17:9–14", "Isaiah 49:1–6", "Ephesians 1:3–14", "Luke 2:21"),
        "Feast of the Holy Name of Jesus and Mary, Mother of God.",
    ),
    "chavara": (
        ("Deuteronomy 6:4–9", "Sirach 45:1–5", "1 Corinthians 9:16–23", "Matthew 5:13–19"),
        "Memorial of St. Kuriakose Elias Chavara, co-founder of CMI & CMC and champion of family prayer.",
    ),
    "denha": (
        ("Exodus 14:15–22", "Isaiah 42:1–8", "Titus 2:11–3:7", "Matthew 3:13–17"),
        "Solemnity of Denha (Epiphany / Baptism of Our Lord in the River Jordan).",
    ),
    "presentation": (
        ("Exodus 13:1–3, 11–16", "Malachi 3:1–4", "Hebrews 9:11–15", "Luke 2:22–40"),
        "Feast of the Presentation of Our Lord in the Temple.",
    ),
    "nineveh_1": (
        ("Jonah 1:1–17", "Joel 2:12–17", "Romans 2:1–11", "Matthew 12:38–42"),
        "Ba'utha d'Ninwaye (Three-Day Fast of Nineveh) — Day 1 of Supplication.",
    ),
    "nineveh_2": (
        ("Jonah 2:1–10", "Isaiah 55:6–11", "1 Timothy 2:1–7", "Luke 13:1–9"),
        "Ba'utha d'Ninwaye (Three-Day Fast of Nineveh) — Day 2 of Repentance.",
    ),
    "nineveh_3": (
        ("Jonah 3:1–10", "Jeremiah 18:1–11", "Colossians 3:1–10", "Luke 11:29–32"),
        "Ba'utha d'Ninwaye (Three-Day Fast of Nineveh) — Day 3 of Mercy & Thanksgiving.",
    ),
    "peturta": (
        ("Exodus 34:27–35", "Isaiah 58:1–12", "Romans 13:11–14:4", "Matthew 6:1–18"),
        "Peturta Sunday preparing the faithful to enter the 50-Day Great Fast (Sawma Rabba).",
    ),
    "ash_monday": (
        ("Genesis 2:15–25", "Joel 2:12–19", "2 Corinthians 5:20–6:10", "Matthew 6:16–21"),
        "Ash / Clean Monday — Entrance into Sawma Rabba (Great Fast).",
    ),
    "st_joseph": (
        ("Genesis 41:37–44", "2 Samuel 7:12–16", "Romans 4:13–18", "Matthew 1:18–25"),
        "Solemnity of Marauseph (St. Joseph), Righteous Spouse of the Blessed Virgin Mary.",
    ),
    "annunciation": (
        ("Genesis 18:1–14", "Isaiah 7:10–15", "Galatians 4:1–7", "Luke 1:26–38"),
        "Solemnity of the Annunciation of Our Lord to the Blessed Virgin Mary.",
    ),
    "lazarus_friday": (
        ("1 Kings 17:17–24", "Ezekiel 37:1–14", "1 Thessalonians 4:13–18", "John 11:1–45"),
        "Friday of the Raising of Lazarus, completing the forty days before Holy Week.",
    ),
    "oshana": (
        ("Genesis 49:8–12", "Zechariah 9:9–12", "Romans 11:13–24", "Matthew 21:1–17"),
        "Solemnity of Oshana (Palm Sunday) — Royal Entry of Christ into Jerusalem.",
    ),
    "pesaha": (
        ("Exodus 12:1–20", "Zechariah 9:9–12", "1 Corinthians 11:23–32", "Matthew 26:17–30"),
        "Pesaha Thursday — Institution of the Holy Qurbana and Washing of the Feet.",
    ),
    "passion_friday": (
        ("Isaiah 52:13–53:12", "Zechariah 12:10–14", "Galatians 6:14–18", "John 18:1–19:42"),
        "Passion Friday (Good Friday) — Veneration of the Life-Giving Cross (Sliva).",
    ),
    "great_saturday": (
        ("Genesis 22:1–19", "Jonah 2:1–11", "Romans 6:3–11", "Matthew 27:62–66"),
        "Great Saturday of Light awaiting the Glorious Resurrection.",
    ),
    "easter": (
        ("Exodus 15:1–11", "Isaiah 60:1–7", "1 Corinthians 15:20–28", "Mark 16:1–8"),
        "Qyamta — Glorious Resurrection of Our Lord and Savior Jesus Christ.",
    ),
    "new_sunday": (
        ("Isaiah 43:8–13", "Sirach 2:7–11", "1 Corinthians 15:1–11", "John 20:19–31"),
        "New Sunday (Puthunjayar) — Profession of Faith of Mar Thoma Sliha: 'My Lord and My God!'",
    ),
    "ascension": (
        ("2 Kings 2:1–15", "Isaiah 52:7–12", "Acts 1:1–14", "Luke 24:36–53"),
        "Solemnity of the Glorious Ascension of Our Lord into Heaven.",
    ),
    "pentecost": (
        ("Exodus 19:1–9, 16–20", "Joel 2:28–32", "Acts 2:1–21", "John 14:15–27"),
        "Solemnity of Pentecost — Descent of the Holy Spirit and inauguration of Slihe.",
    ),
    "friday_of_gold": (
        ("Isaiah 35:3–10", "Proverbs 3:13–20", "Acts 3:1–10", "Luke 10:1–12"),
        "Friday of Gold — Commemorating St. Peter's first miracle in the Name of Jesus.",
    ),
    "peter_paul": (
        ("2 Kings 2:9–14", "Jeremiah 1:4–10", "2 Corinthians 11:21–30", "Matthew 16:13–20"),
        "Solemnity of Sts. Peter and Paul, Pillars of the Apostolic Church.",
    ),
    "dukrana": (
        ("1 Kings 19:15–21", "Isaiah 52:7–10", "1 Corinthians 4:9–16", "John 20:24–29"),
        "Dukrana — Solemnity of the Martyrdom of St. Thomas the Apostle, Father in Faith of India (AD 72).",
    ),
    "st_alphonsa": (
        ("Genesis 12:1–4", "Isaiah 53:2–7", "Colossians 1:24–29", "Matthew 25:1–13"),
        "Solemnity of St. Alphonsa of the Immaculate Conception, First Canonized Saint of the Syro-Malabar Church.",
    ),
    "transfiguration": (
        ("Exodus 24:12–18", "Daniel 7:9–14", "2 Peter 1:16–19", "Matthew 17:1–9"),
        "Feast of the Glorious Transfiguration of Our Lord on Mount Tabor.",
    ),
    "assumption": (
        ("1 Chronicles 15:1–4, 14–16", "Isaiah 61:10–11", "1 Corinthians 15:20–26", "Luke 1:39–56"),
        "Solemnity of Shunoyo (Assumption of the Blessed Virgin Mary) — Patronal Feast of St. Mary's Parish.",
    ),
    "bvm_nativity": (
        ("Genesis 3:14–15", "Isaiah 11:1–5", "Galatians 4:4–7", "Matthew 1:1–17"),
        "Solemnity of the Nativity of the Blessed Virgin Mary (conclusion of Ettunombu).",
    ),
    "holy_cross": (
        ("Numbers 21:4–9", "Isaiah 45:20–25", "1 Corinthians 1:18–25", "John 12:23–33"),
        "Solemnity of the Exaltation of the Glorious and Life-Giving Cross (Sliba).",
    ),
    "little_flower": (
        ("Deuteronomy 32:9–12", "Isaiah 66:10–14", "Romans 8:14–17", "Matthew 18:1–5"),
        "Memorial of St. Thérèse of Lisieux, Patroness of Cherupushpa Mission League (CML).",
    ),
    "all_saints": (
        ("Exodus 19:3–8", "Isaiah 65:17–23", "Hebrews 12:18–24", "Matthew 5:1–12"),
        "Feast of All Saints in Heavenly Glory.",
    ),
    "all_souls": (
        ("Job 19:23–27", "Isaiah 25:6–9", "1 Thessalonians 4:13–18", "John 5:24–29"),
        "Commemoration of All the Faithful Departed.",
    ),
    "immaculate_conception": (
        ("Genesis 3:9–15", "Zephaniah 3:14–17", "Ephesians 1:3–12", "Luke 1:26–38"),
        "Solemnity of the Immaculate Conception of the Blessed Virgin Mary.",
    ),
    "rani_maria": (
        ("Genesis 4:8–10", "Isaiah 61:1–3", "Romans 12:14–21", "Matthew 5:38–48"),
        "Memorial of Bl. Rani Maria Vattalil, Martyr of Charity and Forgiveness.",
    ),
    "st_george": (
        ("Joshua 1:5–9", "Daniel 3:16–20, 24–28", "2 Timothy 2:1–13", "Matthew 10:28–33"),
        "Memorial of St. George, Great Martyr.",
    ),
    "mariam_thresia": (
        ("Ruth 1:15–18", "Isaiah 58:6–11", "Galatians 6:1–10", "Matthew 25:34–40"),
        "Memorial of St. Mariam Thresia Chiramel, Founder of the Congregation of the Holy Family.",
    ),
    "john_baptist": (
        ("Judges 13:2–7", "Isaiah 49:1–6", "Acts 13:22–26", "Luke 1:57–66, 80"),
        "Feast of the Nativity of St. John the Baptist, Forerunner of the Lord.",
    ),
    "euphrasia": (
        ("1 Samuel 1:24–28", "Hosea 2:19–20", "Philippians 3:7–14", "John 15:1–11"),
        "Memorial of St. Euphrasia Eluvathingal (Praying Mother).",
    ),
    "bvm_presentation": (
        ("1 Samuel 1:21–28", "Zechariah 2:10–13", "Hebrews 10:5–10", "Luke 11:27–28"),
        "Memorial of the Presentation of the Blessed Virgin Mary in the Temple.",
    ),
    "kunjachan": (
        ("Leviticus 19:9–18", "Isaiah 42:1–7", "1 Corinthians 1:26–31", "Luke 4:16–21"),
        "Memorial of Bl. Augustine Thevarparampil (Kunjachan), Apostle of the Marginalized.",
    ),
}


# Sunday Propers by (season_id, week_number) -> ReadingQuad
SUNDAY_READINGS: Dict[Tuple[str, int], ReadingQuad] = {
    # Subara (4 Sundays)
    ("subara", 1): ("Genesis 17:1–8", "Isaiah 40:1–11", "Romans 15:4–13", "Luke 1:5–25"),
    ("subara", 2): ("Genesis 18:1–15", "Isaiah 11:1–10", "Ephesians 1:3–14", "Luke 1:26–38"),
    ("subara", 3): ("1 Samuel 1:9–20", "Isaiah 51:1–8", "Galatians 3:23–29", "Luke 1:39–56"),
    ("subara", 4): ("2 Samuel 7:8–16", "Micah 5:2–5", "Romans 1:1–7", "Matthew 1:18–25"),
    # Yalda
    ("yalda", 1): ("Isaiah 9:1–7", "Micah 5:2–5", "Galatians 4:1–7", "Luke 2:21–38"),
    ("yalda", 2): ("Deuteronomy 18:15–19", "Isaiah 49:1–7", "Hebrews 1:1–12", "Matthew 2:1–12"),
    # Denha (Weeks 1..10)
    ("denha", 1): ("Exodus 14:21–31", "Isaiah 42:1–9", "Titus 2:11–3:7", "John 1:29–34"),
    ("denha", 2): ("Exodus 33:12–23", "Isaiah 61:1–6", "2 Corinthians 4:1–6", "John 1:35–51"),
    ("denha", 3): ("Deuteronomy 8:1–10", "Isaiah 55:1–11", "1 Corinthians 10:1–13", "John 2:1–11"),
    ("denha", 4): ("Numbers 21:4–9", "Isaiah 45:18–25", "Ephesians 2:4–10", "John 3:1–21"),
    ("denha", 5): ("Genesis 24:10–20", "Isaiah 12:1–6", "Romans 5:1–11", "John 4:5–30"),
    ("denha", 6): ("Deuteronomy 15:7–11", "Isaiah 35:1–10", "Romans 8:1–11", "John 5:1–18"),
    ("denha", 7): ("Exodus 16:11–18", "Isaiah 54:11–17", "Ephesians 4:17–24", "Luke 4:14–30"),
    ("denha", 8): ("Deuteronomy 30:11–20", "Isaiah 58:1–12", "Romans 12:1–13", "Matthew 5:1–16"),
    ("denha", 9): ("Genesis 15:1–6", "Jeremiah 17:5–10", "1 Thessalonians 5:12–24", "Luke 18:9–14"),
    ("denha", 10): ("Deuteronomy 6:4–13", "Isaiah 1:16–20", "Romans 13:8–14", "Matthew 6:19–34"),
    # Sawma Rabba (Weeks 1..7)
    ("sawma-rabba", 1): ("Exodus 34:27–35", "Isaiah 58:1–12", "Romans 13:11–14:4", "Matthew 4:1–11"),
    ("sawma-rabba", 2): ("Genesis 28:10–22", "Isaiah 55:6–13", "Romans 5:12–21", "Mark 2:1–12"),
    ("sawma-rabba", 3): ("Deuteronomy 4:1–10", "Jeremiah 7:1–11", "2 Corinthians 5:14–21", "Luke 15:11–32"),
    ("sawma-rabba", 4): ("Exodus 17:1–7", "Isaiah 49:8–15", "Hebrews 4:14–5:6", "John 4:13–26"),
    ("sawma-rabba", 5): ("1 Kings 17:8–16", "Isaiah 42:5–12", "Ephesians 5:8–20", "John 9:1–38"),
    ("sawma-rabba", 6): ("Ezekiel 37:1–14", "Zechariah 9:9–12", "Philippians 2:5–11", "John 11:17–44"),
    ("sawma-rabba", 7): ("Genesis 49:8–12", "Zechariah 9:9–12", "Romans 11:13–24", "Matthew 21:1–17"),
    # Qyamta (Weeks 1..7)
    ("qyamta", 1): ("Exodus 15:1–11", "Isaiah 60:1–7", "1 Corinthians 15:20–28", "Mark 16:1–8"),
    ("qyamta", 2): ("Isaiah 43:8–13", "Sirach 2:7–11", "1 Corinthians 15:1–11", "John 20:19–31"),
    ("qyamta", 3): ("Deuteronomy 32:1–7", "Isaiah 26:12–19", "Acts 2:22–36", "Luke 24:13–35"),
    ("qyamta", 4): ("Ezekiel 34:11–16", "Isaiah 40:9–11", "1 Peter 2:20–25", "John 10:1–16"),
    ("qyamta", 5): ("Genesis 12:1–9", "Isaiah 51:9–16", "Colossians 3:1–11", "John 15:1–12"),
    ("qyamta", 6): ("Exodus 24:1–11", "Isaiah 44:1–8", "Acts 4:32–37", "John 16:16–24"),
    ("qyamta", 7): ("2 Kings 2:1–12", "Ezekiel 36:24–28", "Ephesians 1:15–23", "John 17:1–11"),
    # Slihe (Weeks 1..7)
    ("slihe", 1): ("Exodus 19:1–9", "Joel 2:28–32", "Acts 2:1–21", "John 14:15–27"),
    ("slihe", 2): ("Numbers 11:24–30", "Isaiah 61:1–9", "Acts 3:1–16", "Matthew 10:1–15"),
    ("slihe", 3): ("Deuteronomy 6:1–9", "Jeremiah 1:4–10", "Acts 4:8–21", "Luke 10:1–16"),
    ("slihe", 4): ("Joshua 24:14–24", "Isaiah 49:1–7", "Acts 5:12–21", "Matthew 9:35–10:8"),
    ("slihe", 5): ("1 Kings 19:9–18", "Isaiah 52:7–12", "1 Corinthians 12:1–13", "John 15:18–27"),
    ("slihe", 6): ("Exodus 3:1–12", "Amos 7:10–15", "2 Corinthians 4:7–15", "Matthew 28:16–20"),
    ("slihe", 7): ("Deuteronomy 10:12–21", "Isaiah 2:1–5", "Ephesians 2:13–22", "Luke 12:32–40"),
    # Qaita (Weeks 1..7)
    ("qaita", 1): ("Deuteronomy 11:13–21", "Isaiah 55:10–13", "1 Corinthians 3:1–11", "Matthew 13:1–23"),
    ("qaita", 2): ("Leviticus 19:1–4, 9–18", "Isaiah 5:1–7", "Romans 8:18–27", "Matthew 13:24–43"),
    ("qaita", 3): ("Exodus 16:2–15", "Proverbs 9:1–6", "Ephesians 3:14–21", "John 6:26–40"),
    ("qaita", 4): ("1 Kings 19:1–8", "Isaiah 25:6–9", "1 Corinthians 11:23–29", "John 6:47–58"),
    ("qaita", 5): ("Deuteronomy 30:11–16", "Micah 6:6–8", "Galatians 5:16–25", "Luke 10:25–37"),
    ("qaita", 6): ("Genesis 18:20–32", "Isaiah 56:1–7", "Philippians 4:4–9", "Luke 11:1–13"),
    ("qaita", 7): ("Proverbs 3:1–10", "Jeremiah 29:11–14", "Colossians 3:12–17", "Luke 12:13–21"),
    # Eliya–Sliba–Muse (Weeks 1..12)
    ("eliya-sliba-muse", 1): ("1 Kings 18:30–39", "Malachi 4:1–6", "Romans 11:1–12", "Matthew 17:1–13"),
    ("eliya-sliba-muse", 2): ("Numbers 21:4–9", "Isaiah 45:20–25", "1 Corinthians 1:18–25", "John 3:13–21"),
    ("eliya-sliba-muse", 3): ("Exodus 17:8–15", "Isaiah 53:1–7", "Galatians 2:16–21", "Matthew 16:21–28"),
    ("eliya-sliba-muse", 4): ("Deuteronomy 34:1–12", "Isaiah 63:7–14", "Hebrews 3:1–6", "Luke 9:28–36"),
    ("eliya-sliba-muse", 5): ("Exodus 34:1–9", "Daniel 7:9–14", "2 Thessalonians 1:3–12", "Matthew 24:27–35"),
    ("eliya-sliba-muse", 6): ("Deuteronomy 32:36–43", "Isaiah 26:1–9", "1 Thessalonians 4:13–5:11", "Matthew 25:1–13"),
    ("eliya-sliba-muse", 7): ("Proverbs 31:10–31", "Isaiah 60:15–22", "2 Timothy 4:1–8", "Matthew 25:14–30"),
    ("eliya-sliba-muse", 8): ("Daniel 12:1–4", "Ezekiel 34:11–17", "1 Corinthians 15:51–58", "Matthew 25:31–46"),
    ("eliya-sliba-muse", 9): ("Joshua 1:1–9", "Isaiah 40:27–31", "Hebrews 11:1–10", "Luke 17:20–30"),
    ("eliya-sliba-muse", 10): ("Deuteronomy 7:6–11", "Isaiah 51:1–6", "Romans 8:28–39", "Luke 18:1–8"),
    ("eliya-sliba-muse", 11): ("Exodus 19:3–8", "Jeremiah 31:31–34", "Hebrews 12:18–29", "Luke 19:1–10"),
    ("eliya-sliba-muse", 12): ("Genesis 28:11–19", "Isaiah 54:11–17", "1 Peter 2:1–10", "Matthew 22:1–14"),
    # Qudash Edta (4 Sundays)
    ("qudash-edta", 1): ("Exodus 40:17–38", "Isaiah 6:1–8", "1 Corinthians 3:9–17", "Matthew 16:13–20"),
    ("qudash-edta", 2): ("1 Kings 8:22–30", "Ezekiel 43:1–7", "Ephesians 2:19–22", "John 2:13–22"),
    ("qudash-edta", 3): ("2 Chronicles 7:1–7", "Isaiah 60:10–18", "Hebrews 9:1–12", "John 10:22–30"),
    ("qudash-edta", 4): ("Genesis 28:10–18", "Isaiah 65:17–25", "Revelation 21:1–7", "Matthew 24:36–44"),
}


# Weekday Ferial Cycles per season (Monday=0 .. Saturday=5) -> ReadingQuad
SEASON_WEEKDAY_READINGS: Dict[str, Tuple[ReadingQuad, ...]] = {
    "subara": (
        ("Genesis 12:1–7", "Isaiah 2:1–5", "Romans 13:11–14", "Luke 1:5–17"),
        ("Genesis 15:1–6", "Isaiah 9:1–6", "Hebrews 1:1–6", "Luke 1:18–25"),
        ("Genesis 21:1–7", "Isaiah 35:1–6", "Galatians 3:6–14", "Luke 1:26–38"),
        ("Genesis 22:15–18", "Isaiah 40:1–8", "Ephesians 1:3–10", "Luke 1:39–45"),
        ("Judges 13:2–7", "Isaiah 45:8", "Philippians 1:3–11", "Luke 1:46–56"),
        ("1 Samuel 2:1–10", "Malachi 3:1–4", "1 Thessalonians 5:16–24", "Luke 1:57–66"),
    ),
    "yalda": (
        ("Exodus 13:1–10", "Isaiah 11:1–9", "Titus 3:4–7", "Luke 2:15–20"),
        ("Numbers 24:15–19", "Isaiah 12:1–6", "1 John 1:1–7", "Matthew 2:1–12"),
        ("Deuteronomy 18:15–19", "Isaiah 42:1–7", "1 John 2:1–8", "Luke 2:22–32"),
        ("1 Samuel 16:1–13", "Micah 4:1–5", "1 John 3:1–8", "Luke 2:33–40"),
        ("2 Samuel 7:8–16", "Isaiah 60:1–6", "1 John 4:7–16", "John 1:1–14"),
        ("Isaiah 9:1–6", "Jeremiah 23:5–6", "Hebrews 2:10–18", "Luke 2:41–52"),
    ),
    "denha": (
        ("Exodus 15:22–27", "Isaiah 41:8–14", "Romans 6:1–11", "Mark 1:9–15"),
        ("Exodus 17:1–7", "Isaiah 43:1–7", "1 Corinthians 1:1–9", "Mark 1:16–28"),
        ("Deuteronomy 4:32–40", "Isaiah 44:1–5", "2 Corinthians 3:12–18", "Mark 1:29–39"),
        ("Joshua 3:7–17", "Isaiah 49:8–13", "Ephesians 1:15–23", "Mark 2:1–12"),
        ("1 Kings 18:30–39", "Isaiah 55:1–5", "Colossians 1:9–14", "John 1:19–28"),
        ("Deuteronomy 30:15–20", "Isaiah 61:1–4", "1 Timothy 1:12–17", "Luke 3:15–22"),
    ),
    "sawma-rabba": (
        ("Genesis 4:1–12", "Isaiah 1:10–20", "Romans 12:1–8", "Matthew 5:17–26"),
        ("Genesis 6:5–14", "Isaiah 55:6–11", "Romans 12:9–21", "Matthew 5:38–48"),
        ("Genesis 18:20–33", "Jeremiah 17:5–10", "James 1:12–22", "Matthew 6:1–8"),
        ("Exodus 20:1–17", "Ezekiel 18:21–28", "James 2:14–26", "Matthew 7:1–12"),
        ("Deuteronomy 8:1–10", "Hosea 14:1–7", "1 Peter 4:1–11", "Matthew 7:13–27"),
        ("Deuteronomy 26:16–19", "Zechariah 7:8–10", "Hebrews 12:1–11", "Luke 6:27–38"),
    ),
    "qyamta": (
        ("Exodus 12:21–28", "Isaiah 25:6–9", "Acts 2:22–32", "John 20:11–18"),
        ("Exodus 14:26–31", "Isaiah 43:14–21", "Acts 3:12–20", "Luke 24:36–49"),
        ("Deuteronomy 32:39–43", "Isaiah 51:9–11", "Acts 4:8–12", "John 6:35–40"),
        ("1 Samuel 2:1–8", "Isaiah 52:7–10", "Acts 5:27–32", "John 10:27–30"),
        ("Jonah 2:1–10", "Ezekiel 36:24–28", "1 Peter 1:3–9", "John 14:1–7"),
        ("Exodus 15:1–13", "Isaiah 61:10–11", "Colossians 3:1–4", "John 21:1–14"),
    ),
    "slihe": (
        ("Numbers 11:16–25", "Isaiah 44:1–5", "Acts 2:42–47", "Matthew 10:16–23"),
        ("Joshua 1:1–9", "Isaiah 49:1–6", "Acts 4:23–31", "Matthew 10:24–33"),
        ("1 Kings 19:15–21", "Jeremiah 20:7–11", "Acts 8:26–40", "Luke 9:1–6"),
        ("Exodus 4:10–16", "Isaiah 6:1–8", "Acts 9:1–19", "Luke 10:17–24"),
        ("Deuteronomy 18:15–20", "Ezekiel 3:16–21", "Acts 11:19–26", "John 15:9–17"),
        ("1 Chronicles 16:8–18", "Micah 4:1–4", "Acts 13:1–12", "Matthew 28:16–20"),
    ),
    "qaita": (
        ("Leviticus 25:1–12", "Isaiah 32:15–20", "Romans 8:12–17", "Matthew 13:31–35"),
        ("Deuteronomy 28:1–12", "Proverbs 3:13–20", "Galatians 6:1–10", "Matthew 13:44–52"),
        ("Ruth 2:1–12", "Isaiah 58:6–11", "Ephesians 4:1–7", "Luke 8:4–15"),
        ("1 Kings 17:8–16", "Jeremiah 17:7–8", "Philippians 1:9–11", "Luke 12:22–31"),
        ("Deuteronomy 16:13–17", "Hosea 10:12", "Colossians 1:9–14", "John 15:1–8"),
        ("Genesis 8:15–22", "Amos 9:13–15", "2 Corinthians 9:6–15", "Mark 4:26–34"),
    ),
    "eliya-sliba-muse": (
        ("Exodus 17:8–13", "1 Kings 18:20–39", "1 Corinthians 1:18–25", "Matthew 16:24–28"),
        ("Deuteronomy 6:4–13", "Isaiah 45:20–25", "Galatians 6:14–18", "Luke 14:25–33"),
        ("Exodus 33:7–11", "Isaiah 63:7–14", "Philippians 3:7–14", "Mark 8:34–38"),
        ("Deuteronomy 30:11–14", "Daniel 7:13–14", "1 Thessalonians 5:1–11", "Luke 12:35–40"),
        ("Numbers 21:4–9", "Zechariah 12:10", "Colossians 1:15–20", "John 12:24–32"),
        ("Deuteronomy 32:1–4", "Malachi 3:16–18", "Hebrews 12:1–4", "Matthew 24:42–51"),
    ),
    "qudash-edta": (
        ("Exodus 25:1–9", "Isaiah 2:2–5", "1 Corinthians 3:10–17", "Matthew 16:13–19"),
        ("1 Kings 8:27–30", "Isaiah 56:1–7", "Ephesians 2:19–22", "John 2:13–22"),
        ("2 Chronicles 6:18–21", "Ezekiel 37:26–28", "1 Peter 2:4–10", "John 4:19–24"),
        ("Exodus 40:34–38", "Haggai 2:6–9", "Hebrews 10:19–25", "Luke 19:45–48"),
        ("Genesis 28:16–22", "Zechariah 8:1–8", "Ephesians 4:11–16", "John 10:22–30"),
        ("1 Chronicles 29:10–16", "Isaiah 60:11–18", "Revelation 21:2–5", "Matthew 25:1–13"),
    ),
}
