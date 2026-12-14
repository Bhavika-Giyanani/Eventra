/**
 * Shared demo accounts and upcoming events used by both the PostgreSQL seed
 * script (scripts/seedDemo.js) and the offline preview fallback.
 */
const DEMO_ACCOUNTS = [
  {
    name: "Eventra Admin",
    email: "admin@example.com",
    password: "Password123@",
    role: "ADMIN",
  },
  {
    name: "Demo User",
    email: "user@example.com",
    password: "Password123@",
    role: "USER",
  },
];

function buildSeedEvents() {
  const daysFromNow = (days, hour = 18) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  return [
    {
      code: "CNRT-201",
      name: "Arijit Singh Live Symphony",
      venue: "Jio World Garden, Mumbai",
      category: "concert",
      dateTime: daysFromNow(8, 19),
      priceCents: 249900,
      seats: 120,
    },
    {
      code: "CONF-404",
      name: "CraftConf India: Clean Architecture Summit",
      venue: "BIEC Convention Hall, Bengaluru",
      category: "conference",
      dateTime: daysFromNow(14, 10),
      priceCents: 149900,
      seats: 48,
    },
    {
      code: "SPRT-108",
      name: "Premier Badminton Finals Night",
      venue: "Indira Gandhi Indoor Arena, Delhi",
      category: "sports",
      dateTime: daysFromNow(20, 17),
      priceCents: 89900,
      seats: 75,
    },
    {
      code: "THTR-305",
      name: "Mughal-e-Azam: The Musical Revival",
      venue: "NCPA Jamshed Bhabha Theatre, Mumbai",
      category: "theatre",
      dateTime: daysFromNow(25, 19),
      priceCents: 175000,
      seats: 10,
    },
    {
      code: "CNRT-209",
      name: "Midnight Jazz Quartet — Rooftop Session",
      venue: "The Piano Man, Gurugram",
      category: "concert",
      dateTime: daysFromNow(5, 20),
      priceCents: 120000,
      seats: 0,
    },
    {
      code: "CONF-512",
      name: "Frontend Systems & Testing Workshop",
      venue: "T-Hub Auditorium, Hyderabad",
      category: "conference",
      dateTime: daysFromNow(18, 9),
      priceCents: 99900,
      seats: 12,
    },
    {
      code: "SPRT-214",
      name: "Coastal Half Marathon Expo & Race Pass",
      venue: "Marine Drive Promenade, Kochi",
      category: "sports",
      dateTime: daysFromNow(30, 6),
      priceCents: 65000,
      seats: 180,
    },
    {
      code: "OTHR-512",
      name: "Artisan Coffee & Design Makers Showcase",
      venue: "Alembic Art District, Vadodara",
      category: "other",
      dateTime: daysFromNow(34, 11),
      priceCents: 45000,
      seats: 90,
    },
  ];
}

module.exports = { DEMO_ACCOUNTS, buildSeedEvents };
