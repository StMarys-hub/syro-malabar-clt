import type {
  ParishInfo,
  RegularScheduleItem,
  WeeklyBulletin,
} from '../types/parish';

export const VERIFIED_PARISH_INFO: ParishInfo = {
  parish_name: "St. Mary's Syro-Malabar Catholic Church",
  diocese_name: 'St. Thomas Syro-Malabar Catholic Diocese of Chicago',
  address_line: '715 E Arrowood Rd, Charlotte, NC 28217',
  maps_url:
    'https://www.google.com/maps/search/?api=1&query=715+E+Arrowood+Rd+Charlotte+NC+28217',
  phone: '813-318-2186',
  email: 'vicar@stmarysyroclt.org',
  website_url: 'https://stmarysyroclt.org',
  vicar_name: 'Fr. Rajeev Valiyaveettil',
  vicar_title: 'Parish Vicar',
  trustees: [
    { name: 'Jinu Jose Thalachira', role: 'Kaikkaran (Trustee)' },
    { name: 'Thomas K', role: 'Kaikkaran (Trustee)' },
    { name: 'Jossy Vazhacharickal Jose', role: 'Kaikkaran (Trustee)' },
    { name: 'Jessica Joy Kumaramangalam', role: 'Parish Secretary' },
  ],
};

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/profile.php?id=100009197673005',
  youtube: 'https://www.youtube.com/channel/UCbtWOIgoDaKHZ-8D0p860Pg',
  parishApp: 'https://parish-7tg.pages.dev/',
  parishAppHub: 'https://parish-7tg.pages.dev/#/apps',
  parishAppReimbursements: 'https://parish-7tg.pages.dev/#/reimbursements',
  ephphatha: 'https://stmarys-hub.github.io/Ephphatha/',
  carol: 'https://stmarys-hub.github.io/carol/',
  parishOnNet: 'https://stthomas.parishon.net/charlotte/site/login',
} as const;

export const FALLBACK_REGULAR_SCHEDULES: RegularScheduleItem[] = [
  {
    id: 'sun-mal',
    sort_order: 1,
    group_name: 'Sunday Holy Qurbana',
    day_label: 'Sunday',
    time_label: '8:00 AM',
    title: 'Holy Qurbana (Malayalam)',
    location: 'Main Sanctuary — 715 E Arrowood Rd, Charlotte',
    notes: 'Followed by fellowship',
    is_active: true,
  },
  {
    id: 'sun-bilingual',
    sort_order: 2,
    group_name: 'Sunday Holy Qurbana',
    day_label: 'Sunday',
    time_label: '10:30 AM',
    title: 'Holy Qurbana (Malayalam • English on 1st & 3rd Sundays)',
    location: 'Main Sanctuary — 715 E Arrowood Rd, Charlotte',
    notes: 'CCD / Faith Formation classes meet on Sundays; check Parish App for seasonal updates',
    is_active: true,
  },
  {
    id: 'mon-none',
    sort_order: 3,
    group_name: 'Weekday Liturgy',
    day_label: 'Monday',
    time_label: '—',
    title: 'No Scheduled Holy Qurbana',
    location: 'Parish Sanctuary',
    notes: null,
    is_active: true,
  },
  {
    id: 'tue-qurbana',
    sort_order: 4,
    group_name: 'Weekday Liturgy',
    day_label: 'Tuesday',
    time_label: '7:00 PM',
    title: 'Holy Qurbana',
    location: 'Main Sanctuary',
    notes: null,
    is_active: true,
  },
  {
    id: 'wed-novena',
    sort_order: 5,
    group_name: 'Weekday Liturgy',
    day_label: 'Wednesday',
    time_label: '7:00 PM',
    title: 'Holy Qurbana & St. Joseph Novena',
    location: 'Main Sanctuary',
    notes: null,
    is_active: true,
  },
  {
    id: 'thu-novena',
    sort_order: 6,
    group_name: 'Weekday Liturgy',
    day_label: 'Thursday',
    time_label: '7:00 PM',
    title: 'Holy Qurbana & St. Jude Novena',
    location: 'Main Sanctuary',
    notes: null,
    is_active: true,
  },
  {
    id: 'fri-adoration',
    sort_order: 7,
    group_name: 'Weekday Liturgy',
    day_label: 'Friday',
    time_label: '7:00 PM',
    title: 'Holy Qurbana & Eucharistic Adoration',
    location: 'Main Sanctuary',
    notes: null,
    is_active: true,
  },
  {
    id: 'sat-novena',
    sort_order: 8,
    group_name: 'Weekday Liturgy',
    day_label: 'Saturday',
    time_label: '10:00 AM',
    title: 'Holy Qurbana & Mother Mary Novena',
    location: 'Main Sanctuary',
    notes: 'Confession available before Qurbana or by appointment with the Vicar',
    is_active: true,
  },
  {
    id: 'sc-blythewood',
    sort_order: 9,
    group_name: 'South Carolina Outreach Missions',
    day_label: '1st Sunday',
    time_label: '4:30 PM',
    title: 'Holy Qurbana — Columbia / Blythewood Mission',
    location: 'Transfiguration Catholic Church, Blythewood, SC',
    notes: 'Monthly Syro-Malabar Holy Qurbana',
    is_active: true,
  },
  {
    id: 'sc-greer',
    sort_order: 10,
    group_name: 'South Carolina Outreach Missions',
    day_label: '2nd Sunday',
    time_label: '5:00 PM',
    title: 'Holy Qurbana — Greenville / Greer Mission',
    location: 'St. Rafka Maronite Catholic Church, Greer, SC',
    notes: 'Monthly Syro-Malabar Holy Qurbana',
    is_active: true,
  },
];

export const FALLBACK_WEEKLY_BULLETIN: WeeklyBulletin = {
  id: 'static-fallback-bulletin',
  week_start: '2026-12-21',
  week_end: '2026-12-27',
  title: 'Weekly Parish Schedule & Announcements',
  subtitle: "St. Mary's Syro-Malabar Catholic Church, Charlotte, NC",
  greeting: 'Praise be to Jesus Christ, Now, Always, and Forever!',
  intro_text:
    'Welcome to our parish family. Live weekly bulletins and urgent schedule updates sync automatically from the St. Mary’s Parish App.',
  daily_schedule: [
    {
      date: '2026-12-27',
      dayLabel: 'Sunday',
      feastNote: 'First Sunday of Yalda (Nativity)',
      items: [
        { time: '8:00 AM', title: 'Holy Qurbana (Malayalam)' },
        { time: '10:30 AM', title: 'Holy Qurbana (Malayalam / English 1st & 3rd Sun)' },
      ],
    },
    {
      date: '2026-12-29',
      dayLabel: 'Tuesday – Friday',
      feastNote: 'Evening Qurbana, Novenas & Friday Adoration',
      items: [{ time: '7:00 PM', title: 'Holy Qurbana & Scheduled Devotions' }],
    },
    {
      date: '2027-01-02',
      dayLabel: 'Saturday',
      feastNote: 'Our Lady of Perpetual Help / Mother Mary Novena',
      items: [{ time: '10:00 AM', title: 'Holy Qurbana & Mother Mary Novena' }],
    },
  ],
  announcements: [
    {
      id: 'fallback-app',
      order: 1,
      title: "Install the Official St. Mary's Parish App",
      priority: 'important',
      category: 'General & Parish',
      dateTimeLabel: 'Available on iPhone, Android & Web',
      locationLabel: 'parish-7tg.pages.dev',
      body: 'Receive instant push notifications for Holy Qurbana schedule updates, feast celebrations, and weekly vicar messages directly on your phone.',
      actions: [
        {
          label: 'Open Parish App',
          kind: 'external_url',
          url: 'https://parish-7tg.pages.dev/',
        },
      ],
    },
    {
      id: 'fallback-sacraments',
      order: 2,
      title: 'Confession, Sick Visits & Sacramental Preparation',
      priority: 'normal',
      category: 'Liturgy & Sacraments',
      dateTimeLabel: 'Before Holy Qurbana or by Appointment',
      locationLabel: '715 E Arrowood Rd, Charlotte, NC',
      body: 'For Baptism, Marriage preparation, Confession, or Anointing of the Sick, please contact Fr. Rajeev Valiyaveettil directly.',
      actions: [
        {
          label: 'Email Parish Vicar',
          kind: 'external_url',
          url: 'mailto:vicar@stmarysyroclt.org',
        },
      ],
    },
    {
      id: 'fallback-registration',
      order: 3,
      title: 'New Family Registration — Parish On Net',
      priority: 'normal',
      category: 'Parish Events & Wards',
      dateTimeLabel: 'Wards 1 – 5 across Greater Charlotte',
      locationLabel: 'Parish On Net Portal',
      body: 'New Syro-Malabar Catholic families moving to the Charlotte or South Carolina area are warmly invited to register in our parish directory and connect with their local Ward.',
      actions: [
        {
          label: 'Parish On Net Login',
          kind: 'external_url',
          url: 'https://stthomas.parishon.net/charlotte/site/login',
        },
      ],
    },
  ],
  sign_off: {
    closing: 'With Prayers in Christ,',
    name: 'Fr. Rajeev Valiyaveettil',
    title: "Parish Vicar, St. Mary's Syro-Malabar Catholic Church",
    email: 'vicar@stmarysyroclt.org',
    website: 'https://stmarysyroclt.org',
  },
  status: 'published',
  updated_at: '2026-12-26T00:00:00Z',
};

export const SACRAMENTS_LIST = [
  {
    name: 'Holy Baptism (Mamodisa)',
    name_ml: 'മാമ്മോദീസ',
    summary:
      'Administered by washing with natural water while invoking the Most Holy Trinity, conferring sanctifying grace and membership in Christ and His Church.',
    guideline:
      'Parents should contact the Parish Vicar at least one month prior to schedule baptismal preparation and register with the parish.',
  },
  {
    name: 'Holy Qurbana & First Holy Communion',
    name_ml: 'വിശുദ്ധ കുർബാന',
    summary:
      'Christ is truly present in the Holy Eucharist—nourishment for the soul and the summit of our East Syriac liturgical life.',
    guideline:
      'In our parish, CCD / Faith Formation students receive First Holy Communion in 3rd Grade as a sacred milestone in parish life.',
  },
  {
    name: 'Chrismation / Confirmation (Mooron)',
    name_ml: 'സ്ഥൈര്യലേപനം',
    summary:
      'Administered through the laying-on of hands and anointing with sacred Myron (Chrism), sealing the faithful with the gifts of the Holy Spirit.',
    guideline:
      'In the Eastern Catholic tradition, Chrismation is conferred together with Baptism and completed through ongoing catechetical formation.',
  },
  {
    name: 'Reconciliation (Confession)',
    name_ml: 'കുമ്പസാരം',
    summary:
      'Through priestly absolution, the penitent is reconciled with God and the Church and restored in baptismal grace.',
    guideline:
      'Available before weekday and weekend Holy Qurbana, during Great Fast / Feast retreats, or anytime by appointment with the Vicar.',
  },
  {
    name: 'Holy Matrimony',
    name_ml: 'വിവാഹം',
    summary:
      'A lifelong covenant of love and fidelity raised by Christ to the dignity of a Sacrament, crowned in the Syro-Malabar marriage liturgy.',
    guideline:
      'Couples should notify the Parish Vicar at least 6 months in advance to complete diocesan pre-marriage preparation and canonical paperwork.',
  },
  {
    name: 'Anointing of the Sick & Pastoral Care',
    name_ml: 'രോഗീലേപനം',
    summary:
      'Administered with blessed oil and prayer for spiritual strength, peace, healing, and forgiveness of sins during serious illness or advanced age.',
    guideline:
      'For hospital visits, emergency sacraments, or Christian funeral arrangements, call the Parish Vicar immediately at 813-318-2186.',
  },
  {
    name: 'Holy Orders (Priesthood)',
    name_ml: 'തിരുപ്പട്ടം',
    summary:
      'Instituted by Christ through the Apostles to shepherd God’s people, celebrate the Holy Qurbana, and minister the sacraments of salvation.',
    guideline:
      'Young men discerning a vocation to the priesthood or religious life are encouraged to speak with the Parish Vicar.',
  },
] as const;

export const LITURGICAL_BOOK_GROUPS = [
  {
    category: 'Holy Qurbana Texts (Malayalam, Manglish & English)',
    items: [
      {
        title: 'Holy Qurbana — Malayalam Text',
        lang: 'Malayalam',
        url: 'https://drive.google.com/file/d/1I5_S6nEczcgZZXqrO1Xs6J7qeP7MU2xR/view',
      },
      {
        title: 'Holy Qurbana — Manglish Transliteration',
        lang: 'Manglish',
        url: 'https://drive.google.com/file/d/1u6jZH2SSIfLgcaexs6T2lY3yradRyfN7/view',
      },
      {
        title: 'Holy Qurbana — English Text',
        lang: 'English',
        url: 'https://drive.google.com/file/d/12ANNTi6zkt7yXwr6i_pffil9dK9NMUMy/view',
      },
    ],
  },
  {
    category: 'Novenas & Marian Devotions',
    items: [
      {
        title: 'St. Alphonsa Novena (Malayalam)',
        lang: 'Malayalam',
        url: 'https://drive.google.com/file/d/1xpvwwkDsPMqzuJEzobtgtQ8oPpfYugAH/view',
      },
      {
        title: 'Velankanni Matha Novena',
        lang: 'Malayalam',
        url: 'https://syromalabarphila.org/wp-content/uploads/2020/08/VELANKANNI-MATHA-NOVENA_FINAL-2020.pdf',
      },
      {
        title: 'Vanakkamasam (Month of May Marian Prayers)',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Parishudha-Deivamathavinte-Vanakkamaasam-full-pdf.pdf',
      },
    ],
  },
  {
    category: 'Holy Week (Oshana, Pesaha, Passion Friday & Easter)',
    items: [
      {
        title: 'Oshana (Palm Sunday) Prayers — Malayalam',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Osana-Prayers-in-Malayalam.pdf',
      },
      {
        title: 'Palm Sunday Prayers — English',
        lang: 'English',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Palm-Sunday-Prayers.pdf',
      },
      {
        title: 'Pesaha (Holy Thursday) Prayers — Malayalam',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Pesaha-Prayers-in-Malayalam.pdf',
      },
      {
        title: 'Holy Thursday Prayers — English',
        lang: 'English',
        url: 'https://syromalabarphila.org/wp-content/uploads/2020/03/Holy-Thursday-Prayers.pdf',
      },
      {
        title: 'Passion Friday (Good Friday) Prayers — Malayalam',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Good-Friday-Prayers-in-Malayalam.pdf',
      },
      {
        title: 'Good Friday Prayers — English',
        lang: 'English',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Good-Friday-Prayers.pdf',
      },
      {
        title: 'Great Saturday Prayers — Malayalam',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Holy-Saturday-Prayers-in-Malayalam.pdf',
      },
      {
        title: 'Holy Saturday Prayers — English',
        lang: 'English',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Holy-Saturday-Prayers.pdf',
      },
      {
        title: 'Easter Vigil Prayers — Malayalam',
        lang: 'Malayalam',
        url: 'https://syromalabarphila.org/wp-content/uploads/2020/03/Easter-Prayers-in-Malayalam.pdf',
      },
      {
        title: 'Easter Vigil Prayers — English',
        lang: 'English',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Easter-Prayers.pdf',
      },
    ],
  },
  {
    category: 'Seasonal & Year-End Prayer Booklets',
    items: [
      {
        title: 'Christmas Prayer Booklet',
        lang: 'Bilingual',
        url: 'https://syromalabarphila.org/wp-content/uploads/2020/12/Christmas-Booklet-2014-Final.pdf',
      },
      {
        title: 'Year-End Thanksgiving Prayer Book',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/Year-End-Prayer.pdf',
      },
      {
        title: 'New Year Prayer Book',
        lang: 'Malayalam',
        url: 'https://stmarysyroclt.org/wp-content/uploads/2022/05/New-Year-Prayer2.pdf',
      },
    ],
  },
] as const;

export const MINISTRIES_LIST = [
  {
    name: 'CCD / Sunday School (Faith Formation)',
    category: 'Formation & Youth',
    leads: 'Jessica Joy',
    description:
      'Catechetical formation passing on the Catholic faith, Sacred Scripture, and Syro-Malabar liturgical heritage to our children and youth, including First Holy Communion preparation in 3rd Grade.',
  },
  {
    name: 'Cherupushpa / Little Flower Mission League (CML)',
    category: 'Formation & Youth',
    leads: 'Director: Fr. Rajeev Valiyaveettil',
    description:
      'Founded in 1947 at Bharananganam under the patronage of St. Thérèse of Lisieux, inspiring children and youth in missionary zeal, prayer, and spiritual growth.',
  },
  {
    name: 'Youth Ministry (SMYM / Young Adults)',
    category: 'Formation & Youth',
    leads: 'Youth Representatives: Jacob George Nakuzhikattu & Royce Joseph Kuzhikkattu',
    description:
      'Uniting parish high-schoolers, college students, and young professionals in fellowship, adoration, retreats, and charitable outreach.',
  },
  {
    name: "Marian Women's Forum",
    category: 'Fellowship & Prayer',
    leads: 'Jiya George Vichattu',
    description:
      'A vibrant fellowship of women in our parish who gather for prayer, spiritual enrichment, and service supporting parish celebrations and community growth.',
  },
  {
    name: "St. Joseph's Men's Forum",
    category: 'Fellowship & Prayer',
    leads: 'Sujai Jose',
    description:
      'Strengthening fathers and men of the parish through prayer, fraternity, and hands-on service modeled after St. Joseph.',
  },
  {
    name: 'Society of St. Vincent de Paul',
    category: 'Charity & Outreach',
    leads: 'Joshy Thomas',
    description:
      'Dedicated to Christian charity and personal service to the poor and needy in the Greater Charlotte community and in India.',
  },
  {
    name: 'Altar Servers Ministry',
    category: 'Liturgy & Worship',
    leads: 'Training & Scheduling: Binoy K Philip',
    description:
      'Assists the celebrant in the sanctuary during Holy Qurbana and solemn liturgical celebrations with reverence, responses, and hymns.',
  },
  {
    name: 'Church Choir',
    category: 'Liturgy & Worship',
    leads: 'Annu Jose',
    description:
      'Leads the congregation in sacred Malayalam and English liturgical hymns during Sunday Holy Qurbana, novenas, and feast days.',
  },
  {
    name: 'Adoration Ministry',
    category: 'Liturgy & Worship',
    leads: 'Jinson Antony',
    description:
      'Coordinates Eucharistic Adoration, intercessory prayer hours, and spiritual vigils before the Blessed Sacrament.',
  },
  {
    name: 'St. Paul Lector Ministry',
    category: 'Liturgy & Worship',
    leads: 'Jainmary Jose',
    description:
      'Proclaims the Old Testament and Apostolic Epistle readings reverently during Holy Qurbana.',
  },
  {
    name: 'Liturgy Presentation Ministry',
    category: 'Liturgy & Worship',
    leads: 'Jyothi George',
    description:
      'Prepares bilingual sanctuary projection slides so all parishioners can participate prayerfully in the Holy Qurbana.',
  },
  {
    name: 'Flower Arrangement Ministry',
    category: 'Sanctuary & Stewardship',
    leads: 'Jessy George',
    description:
      'Adorns the Madbaha (sanctuary) and altar for Sunday Qurbana, Marian feasts, and major liturgical seasons.',
  },
  {
    name: 'Kolbe Media Ministry',
    category: 'Sanctuary & Stewardship',
    leads: 'Nimmy Tom',
    description:
      'Supports parish livestreaming, photography, digital media, and event coverage.',
  },
  {
    name: 'Safe Environment Ministry',
    category: 'Parish Governance',
    leads: 'Cynthia Francis Pudukadan',
    description:
      'Implements diocesan Safe Environment training, background compliance, and child-protection guidelines across all parish programs.',
  },
  {
    name: 'Accounts & Stewardship Team',
    category: 'Parish Governance',
    leads: 'Thomas Menachery & Harrison Sebastian',
    description:
      'Supports transparent parish accounting, financial stewardship, and bookkeeping alongside the Trustees.',
  },
  {
    name: 'Lawn Care & Campus Ministry',
    category: 'Sanctuary & Stewardship',
    leads: 'Sujith Joseph',
    description:
      'Maintains the beauty, cleanliness, and landscaping of our 715 E Arrowood Rd church grounds.',
  },
] as const;

export interface ParishAppCardItem {
  id: string;
  status: 'active' | 'coming_soon';
  badge: string;
  name: string;
  tagline: string;
  url: string;
  description: string;
  highlights: readonly string[];
  secondaryLinks: readonly { label: string; url: string }[];
}

export const PARISH_APPS: readonly ParishAppCardItem[] = [
  {
    id: 'parish-pwa',
    status: 'active',
    badge: 'Official Mobile PWA',
    name: "St. Mary's Parish App",
    tagline: 'Weekly Bulletins, Push Alerts & Schedules',
    url: 'https://parish-7tg.pages.dev/',
    description:
      'Live weekly bulletins, push notifications for schedule changes, special Vicar notices, ministry updates, and digital parish reimbursements.',
    highlights: ['Instant Push Alerts', 'Weekly Bulletin Archive', 'Offline Ready'],
    secondaryLinks: [
      { label: 'Apps Hub', url: 'https://parish-7tg.pages.dev/#/apps' },
      { label: 'Reimbursements', url: 'https://parish-7tg.pages.dev/#/reimbursements' },
    ],
  },
  {
    id: 'ephphatha',
    status: 'active',
    badge: 'Daily Scripture & Catechism',
    name: 'Ephphatha — Bible in a Year',
    tagline: '365-Day Bilingual Scripture Sanctuary',
    url: 'https://stmarys-hub.github.io/Ephphatha/',
    description:
      'Structured 365-day Catholic Bible reading companion with English & Malayalam Scripture, daily reflections, and reading progress tracking.',
    highlights: ['365-Day Reading Plan', 'Audio & Reflections', 'Mobile Friendly'],
    secondaryLinks: [],
  },
  {
    id: 'carol',
    status: 'active',
    badge: 'Seasonal Ministry App',
    name: "St. Mary's Christmas Carol Companion",
    tagline: 'Ward W1–W5 Routes & Carol Songbook',
    url: 'https://stmarys-hub.github.io/carol/',
    description:
      'Multi-Ward (Wards 1–5) Christmas caroling songbook with Malayalam & Manglish lyrics, low-glare night reader, and route schedules.',
    highlights: ['Wards 1–5 Schedules', 'Malayalam + Manglish Lyrics', 'Night Reader'],
    secondaryLinks: [],
  },
  {
    id: 'parish-on-net',
    status: 'active',
    badge: 'Diocesan Directory Portal',
    name: 'Parish On Net',
    tagline: 'Family Directory, CCD & Contributions',
    url: 'https://stthomas.parishon.net/charlotte/site/login',
    description:
      'Official St. Thomas Diocese parishioner portal for family registration, sacramental records, CCD enrollment, and annual contributions.',
    highlights: ['New Family Registration', 'CCD Enrollment', 'Contribution Statements'],
    secondaryLinks: [],
  },
  {
    id: 'choir-scheduler',
    status: 'coming_soon',
    badge: 'For Choir Team & Members',
    name: "St. Mary's Choir Team App",
    tagline: 'Choir Scheduling, Song Lists & English / Malayalam Teams',
    url: '',
    description:
      'Built specifically for parish choir members and coordinators to schedule choir teams for Sundays, weekdays, and special feast days—organizing song lists, rehearsals, and both English and Malayalam Choir rosters.',
    highlights: [
      'Member & Day Scheduling',
      'English & Malayalam Choirs',
      'Songs & Special Feast Days',
    ],
    secondaryLinks: [],
  },
];

export const PREVIOUS_VICARS = [
  {
    name: 'Fr. Sijo (Mathew) Tharakunnel',
    tenure: '08/2020 – 08/2022',
    photo: '/images/sijo mathew.jpg',
  },
  {
    name: 'Fr. Siby Sebastian',
    tenure: '09/2018 – 08/2020',
    photo: '/images/siby s.png',
  },
  {
    name: 'Fr. George Danavelil',
    tenure: '10/2017 – 09/2018',
    photo: '/images/george-d.webp',
  },
  {
    name: 'Fr. Paul Chalissery',
    tenure: '07/2017 – 10/2017 (First Pastor)',
    photo: '/images/paul.webp',
  },
] as const;

export const ECCLESIAL_LEADERS = [
  {
    name: 'Major Archbishop Mar Raphael Thattil',
    role: 'Major Archbishop of the Syro-Malabar Catholic Church (since January 2024)',
    photo: '/images/Major Archbishop Raphael Thattil.jpeg',
  },
  {
    name: 'Bishop Mar Joy Alappatt',
    role: 'Bishop, St. Thomas Syro-Malabar Catholic Diocese of Chicago (appointed July 2022)',
    photo: '/images/mar-joy-alappatt.webp',
  },
  {
    name: 'Bishop Emeritus Mar Jacob Angadiath',
    role: 'Founding Bishop of the Diocese of Chicago (March 2001 – July 2022)',
    photo: '/images/mar-jacob-angadiath.webp',
  },
] as const;

export const PARISH_COUNCIL_MEMBERS = [
  { name: 'Joshy Thomas Parathanathu', role: 'Pastoral Council' },
  { name: 'Sr. Agnes SCV', role: 'Religious Consecrated Life' },
  { name: 'Jiya George Vichattu', role: "Marian Women's Forum" },
  { name: 'Jacob George Nakuzhikattu', role: 'Youth Representative' },
  { name: 'Royce Joseph Kuzhikkattu', role: 'Youth Representative' },
  { name: 'Sujith Joseph Ooroth', role: 'Council Member — Ward 1' },
  { name: 'Sujai Thirunilath', role: 'Council Member — Ward 2' },
  { name: 'Jyothi George Sebastian', role: 'Council Member — Ward 2' },
  { name: 'Asha Antony Puthiyamadam', role: 'Council Member — Ward 3' },
  { name: 'Jinson Antony Karukappallil', role: 'Council Member — Ward 4' },
  { name: 'Rinto Mathew Placherikuzhiyil', role: 'Council Member — Ward 5' },
  { name: 'Nimmy Tom Puthenpurackal', role: 'Council Member — Ward 5' },
] as const;

export const WARD_REPRESENTATIVES = [
  {
    ward: 'Ward 1',
    rep1: 'Sujith Joseph Ooroth',
    rep2: 'Leena (Lesily) Jose Nakuzhikattu',
  },
  {
    ward: 'Ward 2',
    rep1: 'Sujai Thirunilath',
    rep2: 'Jyothi George Sebastian',
  },
  {
    ward: 'Ward 3',
    rep1: 'Jithin Josey Punnapuzha',
    rep2: 'Asha Antony Puthiyamadam',
  },
  {
    ward: 'Ward 4',
    rep1: 'Jinson Antony Karukappallil',
    rep2: 'Linet Jose Mankottil',
  },
  {
    ward: 'Ward 5',
    rep1: 'Rinto Mathew Placherikuzhiyil',
    rep2: 'Nimmy Tom Puthenpurackal',
  },
] as const;

export interface ParishGalleryItem {
  id: string;
  title: string;
  category: 'Church & Sanctuary' | 'Feasts & Liturgies' | 'Parish Life & Youth';
  src: string;
  alt: string;
  caption: string;
  dateLabel?: string;
}

export const PARISH_GALLERY_BASE: readonly ParishGalleryItem[] = [
  {
    id: 'madbaha-sanctuary',
    title: 'The Madbaha (Main Sanctuary & Altar)',
    category: 'Church & Sanctuary',
    src: '/images/home3.png',
    alt: "Main sanctuary and altar of St. Mary's Syro-Malabar Catholic Church featuring the Risen Christ mural and carved Mar Thoma Cross",
    caption:
      'Our consecrated sanctuary altar adorned with the Risen Lord, the carved wooden Mar Thoma Cross, Our Blessed Mother, and St. Thomas.',
    dateLabel: '715 E Arrowood Rd, Charlotte',
  },
  {
    id: 'marian-grotto',
    title: "Our Lady's Marian Grotto",
    category: 'Church & Sanctuary',
    src: '/images/gallery/marian-grotto.jpg',
    alt: "Illuminated stone Marian Grotto of Our Lady adorned with flowers and candles at St. Mary's Parish",
    caption:
      'Outdoor stone Marian Grotto illuminated for evening Rosary, novenas, and quiet personal prayer.',
    dateLabel: 'Parish Grounds',
  },
  {
    id: 'church-campus-exterior',
    title: "St. Mary's Church Campus & Sacred Heart Shrine",
    category: 'Church & Sanctuary',
    src: '/images/home2.webp',
    alt: "Exterior of St. Mary's Syro-Malabar Catholic Church and Sacred Heart of Jesus shrine surrounded by blooming roses",
    caption:
      'Church exterior, blooming Sacred Heart garden shrine, and ceremonial flagpole (Kodimaram) on our Charlotte campus.',
    dateLabel: 'Charlotte, NC',
  },
  {
    id: 'feast-procession',
    title: 'Parish Feast (Thirunnal) Procession',
    category: 'Feasts & Liturgies',
    src: '/images/gallery/feast-procession.jpg',
    alt: "St. Mary's parishioners walking in festive Thirunnal procession with ceremonial umbrellas (Muthukkuda) and golden crosses",
    caption:
      'Traditional Syro-Malabar Pradakshinam with ceremonial Muthukkuda umbrellas, golden processional crosses, and joyful parish families.',
    dateLabel: 'Annual Parish Feast',
  },
  {
    id: 'grotto-benediction',
    title: 'Solemn Eucharistic Benediction at the Grotto',
    category: 'Feasts & Liturgies',
    src: '/images/gallery/grotto-benediction.jpg',
    alt: 'Solemn Eucharistic Benediction beneath a ceremonial canopy in front of the illuminated Marian Grotto',
    caption:
      'Clergy and altar servers offering Solemn Eucharistic Benediction beneath the liturgical canopy at the Marian Grotto.',
    dateLabel: 'Feast Evening Liturgy',
  },
  {
    id: 'pesaha-washing-feet',
    title: 'Pesaha Thursday — Washing of the Feet',
    category: 'Feasts & Liturgies',
    src: '/images/gallery/pesaha-washing-feet.jpg',
    alt: "Pesaha Thursday Washing of the Feet liturgy inside St. Mary's Syro-Malabar Catholic Church sanctuary",
    caption:
      'Sacred Pesaha (Maundy Thursday) Washing of the Feet ceremony recalling Christ’s humility and institution of the Holy Qurbana.',
    dateLabel: 'Holy Week',
  },
  {
    id: 'way-of-the-cross',
    title: 'Outdoor Passion Friday Way of the Cross',
    category: 'Feasts & Liturgies',
    src: '/images/gallery/way-of-the-cross.jpg',
    alt: 'Parishioners walking prayerfully along the wooded outdoor Stations of the Cross behind the Crucifix on Good Friday',
    caption:
      'Parishioners meditating together along our wooded outdoor Stations of the Cross on Passion Friday.',
    dateLabel: 'Good Friday',
  },
  {
    id: 'parish-children-ccd',
    title: 'Parish Children, Youth & CCD Family',
    category: 'Parish Life & Youth',
    src: '/images/gallery/parish-children-ccd.jpg',
    alt: "St. Mary's parish children, youth, and Fr. Rajeev gathered joyfully in front of the sanctuary altar",
    caption:
      'Our vibrant next generation of CCD students, altar servers, and youth gathered with Fr. Rajeev before the Madbaha.',
    dateLabel: 'Faith Formation & Youth',
  },
  {
    id: 'campus-service-day',
    title: 'Parish Campus Stewardship & Service Day',
    category: 'Parish Life & Youth',
    src: '/images/gallery/campus-service-day.jpg',
    alt: "Parish volunteers working together outdoors in front of the Sacred Heart statue to care for the church grounds",
    caption:
      'Volunteers uniting in fellowship and hands-on stewardship to care for our church campus and wooded grounds.',
    dateLabel: 'Community Stewardship',
  },
  {
    id: 'pontifical-qurbana',
    title: 'Solemn Pontifical Holy Qurbana',
    category: 'Feasts & Liturgies',
    src: '/images/home1.jpg',
    alt: "Bishops and concelebrating priests celebrating Solemn Holy Qurbana at St. Mary's sanctuary altar",
    caption:
      'Bishops and clergy gathered around the sanctuary bema during a solemn liturgical celebration at St. Mary’s.',
    dateLabel: 'Parish Consecration & Solemnities',
  },
  {
    id: 'parish-feast-thirunnal',
    title: 'Annual Parish Feast (Thirunnal) Celebration',
    category: 'Feasts & Liturgies',
    src: '/images/ParishFeast2026.jpeg',
    alt: "St. Mary's Syro-Malabar Catholic Church Parish Feast 2026 schedule and celebration poster",
    caption:
      'Nine-day Marian Thirunnal celebration uniting Wards 1–5 in Kodiyettu, Rosary, Novena, Holy Qurbana, and Eucharistic Procession.',
    dateLabel: 'Annual Marian Perunnal',
  },
];
