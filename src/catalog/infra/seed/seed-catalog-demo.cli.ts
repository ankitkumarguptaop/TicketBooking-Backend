import 'dotenv/config';
import { createHash } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import typeOrmConfig, {
  relaxConnectAttemptTimeout,
} from '../../../shared/infra/database/typeorm.config';

/**
 * DEV ONLY: fills the catalog schema with demo movies, theatres, screens,
 * seat layouts and a week of shows, so the web app has something to show
 * before the admin portal exists.
 *
 *   npm run seed:catalog            add demo data (idempotent)
 *   npm run seed:catalog -- --reset wipe every catalog row first
 *
 * Writes rows directly with raw SQL, bypassing the domain and the outbox
 * (no MovieAdded / ShowScheduled events). Ids are derived from fixed keys,
 * so re-running inserts nothing twice; run it again on a later day to add
 * shows for the new days.
 */
const logger = new Logger('SeedCatalogDemo');

const LOCAL_OFFSET = '+05:30'; // Asia/Kolkata, no DST
const DAYS_AHEAD = 7;
const CLEANING_GAP_MINUTES = 20;
/** Local start times; each slot fits a movie of up to 190 min + cleaning gap. */
const SHOW_SLOTS = ['10:00', '13:30', '17:00', '20:30'];

type SeatCategory = 'REGULAR' | 'PREMIUM' | 'RECLINER';

/** Rupees per category; stored as paise (amount_minor). */
const PRICES: Record<SeatCategory, number> = {
  REGULAR: 200,
  PREMIUM: 320,
  RECLINER: 550,
};

/** Deterministic UUID (v5 layout) from a key, so re-runs hit the same ids. */
function seedId(key: string): string {
  const h = createHash('sha1').update(`catalog-demo:${key}`).digest('hex');
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

// ---------------------------------------------------------------- movies

interface DemoMovie {
  key: string;
  title: string;
  description: string;
  genres: string[];
  language: string;
  runtimeMinutes: number;
  certificate: 'U' | 'UA_7' | 'UA_13' | 'UA_16' | 'A';
  releaseDate: string;
}

const MOVIES: DemoMovie[] = [
  {
    key: 'monsoon-express',
    title: 'Monsoon Express',
    description:
      'A night train, a missing diamond and nine strangers who all have a reason to lie.',
    genres: ['THRILLER', 'MYSTERY'],
    language: 'hi',
    runtimeMinutes: 142,
    certificate: 'UA_13',
    releaseDate: '2026-11-20',
  },
  {
    key: 'orbit-of-silence',
    title: 'Orbit of Silence',
    description:
      'The last crew of a failing space station must choose who goes home.',
    genres: ['SCI_FI', 'DRAMA'],
    language: 'en',
    runtimeMinutes: 158,
    certificate: 'UA_13',
    releaseDate: '2026-11-13',
  },
  {
    key: 'kaveri-kings',
    title: 'Kaveri Kings',
    description:
      'Two rival boat-racing families, one festival, and a feud three generations old.',
    genres: ['ACTION', 'DRAMA'],
    language: 'ta',
    runtimeMinutes: 171,
    certificate: 'UA_16',
    releaseDate: '2026-11-27',
  },
  {
    key: 'pixel-pals',
    title: 'Pixel Pals',
    description:
      'A lonely robot vacuum and a stray cat team up to save their apartment block.',
    genres: ['ANIMATION', 'FAMILY', 'COMEDY'],
    language: 'en',
    runtimeMinutes: 96,
    certificate: 'U',
    releaseDate: '2026-11-06',
  },
  {
    key: 'shaadi-season',
    title: 'Shaadi Season',
    description:
      'A wedding planner books five weddings on the same weekend. What could go wrong?',
    genres: ['COMEDY', 'ROMANCE'],
    language: 'hi',
    runtimeMinutes: 128,
    certificate: 'UA_7',
    releaseDate: '2026-10-30',
  },
  {
    key: 'red-ledger',
    title: 'The Red Ledger',
    description:
      'An honest accountant finds the one page of the books nobody was meant to read.',
    genres: ['CRIME', 'THRILLER'],
    language: 'te',
    runtimeMinutes: 149,
    certificate: 'A',
    releaseDate: '2026-11-21',
  },
  {
    key: 'hills-remember',
    title: 'The Hills Remember',
    description:
      'A grandmother walks her granddaughter back to the village she fled in 1971.',
    genres: ['DRAMA', 'HISTORY'],
    language: 'bn',
    runtimeMinutes: 133,
    certificate: 'U',
    releaseDate: '2026-10-23',
  },
  {
    key: 'midnight-shift',
    title: 'Midnight Shift',
    description:
      'Something keeps calling the hospital switchboard from a ward that was closed in 1998.',
    genres: ['HORROR'],
    language: 'ml',
    runtimeMinutes: 118,
    certificate: 'A',
    releaseDate: '2026-11-14',
  },
];

// ------------------------------------------------------ theatres & screens

type LayoutName = 'compact' | 'standard' | 'premium';

interface DemoTheatre {
  key: string;
  name: string;
  city: string;
  address: string;
  screens: { name: string; layout: LayoutName }[];
}

const THEATRES: DemoTheatre[] = [
  {
    key: 'mumbai-andheri',
    name: 'Balcony Cinemas: Andheri',
    city: 'Mumbai',
    address: 'Infiniti Mall, New Link Road, Andheri West, Mumbai 400053',
    screens: [
      { name: 'Screen 1', layout: 'premium' },
      { name: 'Screen 2', layout: 'standard' },
      { name: 'Screen 3', layout: 'compact' },
    ],
  },
  {
    key: 'mumbai-lower-parel',
    name: 'Starlight Multiplex: Lower Parel',
    city: 'Mumbai',
    address: 'Senapati Bapat Marg, Lower Parel, Mumbai 400013',
    screens: [
      { name: 'Audi 1', layout: 'standard' },
      { name: 'Audi 2', layout: 'compact' },
    ],
  },
  {
    key: 'bengaluru-koramangala',
    name: 'Balcony Cinemas: Koramangala',
    city: 'Bengaluru',
    address: '80 Feet Road, Koramangala 4th Block, Bengaluru 560034',
    screens: [
      { name: 'Screen 1', layout: 'premium' },
      { name: 'Screen 2', layout: 'standard' },
    ],
  },
  {
    key: 'pune-kalyani-nagar',
    name: 'Reel Talkies: Kalyani Nagar',
    city: 'Pune',
    address: 'Nagar Road, Kalyani Nagar, Pune 411006',
    screens: [
      { name: 'Screen 1', layout: 'standard' },
      { name: 'Screen 2', layout: 'compact' },
    ],
  },
  {
    key: 'delhi-saket',
    name: 'Starlight Multiplex: Saket',
    city: 'Delhi',
    address: 'Select Citywalk, Saket District Centre, New Delhi 110017',
    screens: [
      { name: 'Audi 1', layout: 'premium' },
      { name: 'Audi 2', layout: 'standard' },
    ],
  },
];

interface SeatSpec {
  row: string;
  number: number;
  category: SeatCategory;
  gridRow: number;
  gridCol: number;
}

/**
 * Row A is nearest the screen (grid_row 0). A blank grid column splits each
 * row into blocks (the aisle); recliners take two grid columns each.
 */
const LAYOUTS: Record<
  LayoutName,
  {
    rows: number;
    seatsPerRow: number;
    aisleAfter: number[];
    premiumFrom: number;
    recliners: number;
  }
> = {
  // 8 rows x 12: A-F regular, G-H premium
  compact: {
    rows: 8,
    seatsPerRow: 12,
    aisleAfter: [6],
    premiumFrom: 6,
    recliners: 0,
  },
  // 11 rows x 16 + a recliner row: A-G regular, H-L premium, M recliner
  standard: {
    rows: 11,
    seatsPerRow: 16,
    aisleAfter: [4, 12],
    premiumFrom: 7,
    recliners: 8,
  },
  // 12 rows x 20 + a recliner row: A-H regular, J-M premium, N recliner
  premium: {
    rows: 12,
    seatsPerRow: 20,
    aisleAfter: [5, 15],
    premiumFrom: 8,
    recliners: 10,
  },
};

const ROW_LABELS = 'ABCDEFGHJKLMNPQRST'; // I and O skipped, as in most cinemas

function buildLayout(name: LayoutName): SeatSpec[] {
  const l = LAYOUTS[name];
  const seats: SeatSpec[] = [];
  for (let r = 0; r < l.rows; r++) {
    let col = 0;
    for (let n = 1; n <= l.seatsPerRow; n++) {
      seats.push({
        row: ROW_LABELS[r],
        number: n,
        category: r >= l.premiumFrom ? 'PREMIUM' : 'REGULAR',
        gridRow: r,
        gridCol: col,
      });
      col += l.aisleAfter.includes(n) ? 2 : 1;
    }
  }
  if (l.recliners > 0) {
    // One empty grid row before the recliners; centred under the rows above.
    const gridRow = l.rows + 1;
    const rowWidth = l.seatsPerRow + l.aisleAfter.length;
    const start = Math.max(0, Math.floor((rowWidth - l.recliners * 2) / 2));
    for (let n = 1; n <= l.recliners; n++) {
      seats.push({
        row: ROW_LABELS[l.rows],
        number: n,
        category: 'RECLINER',
        gridRow,
        gridCol: start + (n - 1) * 2,
      });
    }
  }
  return seats;
}

// ------------------------------------------------------------------ main

async function insertMovies(m: EntityManager, now: Date): Promise<number> {
  let added = 0;
  for (const mv of MOVIES) {
    const rows: unknown[] = await m.query(
      `INSERT INTO catalog.movies
         (id, title, description, genres, language, runtime_minutes,
          certificate, release_date, poster_url, created_at, updated_at, version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $10, 1)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      [
        seedId(`movie:${mv.key}`),
        mv.title,
        mv.description,
        mv.genres,
        mv.language,
        mv.runtimeMinutes,
        mv.certificate,
        mv.releaseDate,
        `https://picsum.photos/seed/${mv.key}/400/600`,
        now,
      ],
    );
    added += rows.length;
  }
  return added;
}

async function insertTheatres(
  m: EntityManager,
  now: Date,
): Promise<{ theatres: number; screens: number; seats: number }> {
  const count = { theatres: 0, screens: 0, seats: 0 };
  for (const t of THEATRES) {
    const theatreId = seedId(`theatre:${t.key}`);
    const tr: unknown[] = await m.query(
      `INSERT INTO catalog.theatres (id, name, city, address, created_at, updated_at, version)
       VALUES ($1, $2, $3, $4, $5, $5, 1)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      [theatreId, t.name, t.city, t.address, now],
    );
    count.theatres += tr.length;

    for (const s of t.screens) {
      const screenKey = `screen:${t.key}:${s.name}`;
      const screenId = seedId(screenKey);
      const sr: unknown[] = await m.query(
        `INSERT INTO catalog.screens (id, theatre_id, name, created_at, updated_at, version)
         VALUES ($1, $2, $3, $4, $4, 1)
         ON CONFLICT (id) DO NOTHING
         RETURNING id`,
        [screenId, theatreId, s.name, now],
      );
      count.screens += sr.length;

      const seats = buildLayout(s.layout);
      // One round trip per screen: unnest turns parallel arrays into rows.
      const seatRows: unknown[] = await m.query(
        `INSERT INTO catalog.seats (id, screen_id, row_label, seat_number, category, grid_row, grid_col)
         SELECT id, $2, row_label, seat_number, category, grid_row, grid_col
           FROM unnest($1::uuid[], $3::varchar[], $4::int[],
                       $5::catalog.seat_category[], $6::int[], $7::int[])
             AS x(id, row_label, seat_number, category, grid_row, grid_col)
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [
          seats.map((x) => seedId(`${screenKey}:${x.row}${x.number}`)),
          screenId,
          seats.map((x) => x.row),
          seats.map((x) => x.number),
          seats.map((x) => x.category),
          seats.map((x) => x.gridRow),
          seats.map((x) => x.gridCol),
        ],
      );
      count.seats += seatRows.length;
    }
  }
  return count;
}

/** Today's date in India, as YYYY-MM-DD, plus `offset` days. */
function localDate(now: Date, offset: number): string {
  const shifted = new Date(
    now.getTime() + (5.5 * 60 + offset * 24 * 60) * 60_000,
  );
  return shifted.toISOString().slice(0, 10);
}

async function insertShows(m: EntityManager, now: Date): Promise<number> {
  const screens = THEATRES.flatMap((t) =>
    t.screens.map((s) => ({
      key: `screen:${t.key}:${s.name}`,
      layout: s.layout,
    })),
  );

  const shows: {
    id: string;
    movieId: string;
    screenId: string;
    startsAt: Date;
    endsAt: Date;
    blockedUntil: Date;
  }[] = [];
  const prices: { showId: string; category: SeatCategory; amount: number }[] =
    [];

  for (let day = 0; day < DAYS_AHEAD; day++) {
    const date = localDate(now, day);
    for (const [si, screen] of screens.entries()) {
      const categories = [
        ...new Set(buildLayout(screen.layout).map((x) => x.category)),
      ];
      for (const [slotIdx, slot] of SHOW_SLOTS.entries()) {
        const startsAt = new Date(`${date}T${slot}:00${LOCAL_OFFSET}`);
        if (startsAt <= now) continue; // already started: nobody can book it

        // Rotate movies so every screen and day shows a mix.
        const movie = MOVIES[(si + slotIdx * 3 + day) % MOVIES.length];
        const endsAt = new Date(
          startsAt.getTime() + movie.runtimeMinutes * 60_000,
        );
        const showId = seedId(`show:${screen.key}:${date}:${slot}`);
        shows.push({
          id: showId,
          movieId: seedId(`movie:${movie.key}`),
          screenId: seedId(screen.key),
          startsAt,
          endsAt,
          blockedUntil: new Date(
            endsAt.getTime() + CLEANING_GAP_MINUTES * 60_000,
          ),
        });
        // Evening shows cost a bit more.
        const evening = slotIdx >= 2 ? 1.2 : 1;
        for (const category of categories) {
          prices.push({
            showId,
            category,
            amount: Math.round(PRICES[category] * evening) * 100,
          });
        }
      }
    }
  }
  if (shows.length === 0) return 0;

  // One statement for every show. No conflict target: a row is skipped both
  // when its id exists (re-run) and when it overlaps an existing show on the
  // same screen (the EXCLUDE constraint), e.g. one an admin scheduled by hand.
  const inserted: { id: string }[] = await m.query(
    `INSERT INTO catalog.shows
       (id, movie_id, screen_id, starts_at, ends_at, blocked_until,
        status, created_at, updated_at, version)
     SELECT id, movie_id, screen_id, starts_at, ends_at, blocked_until,
            'SCHEDULED', $7, $7, 1
       FROM unnest($1::uuid[], $2::uuid[], $3::uuid[],
                   $4::timestamptz[], $5::timestamptz[], $6::timestamptz[])
         AS x(id, movie_id, screen_id, starts_at, ends_at, blocked_until)
     ON CONFLICT DO NOTHING
     RETURNING id`,
    [
      shows.map((s) => s.id),
      shows.map((s) => s.movieId),
      shows.map((s) => s.screenId),
      shows.map((s) => s.startsAt),
      shows.map((s) => s.endsAt),
      shows.map((s) => s.blockedUntil),
      now,
    ],
  );

  // Prices only for the shows this run actually created.
  const created = new Set(inserted.map((r) => r.id));
  const newPrices = prices.filter((p) => created.has(p.showId));
  if (newPrices.length > 0) {
    await m.query(
      `INSERT INTO catalog.show_prices (show_id, seat_category, amount_minor, currency)
       SELECT show_id, category, amount, 'INR'
         FROM unnest($1::uuid[], $2::catalog.seat_category[], $3::int[])
           AS x(show_id, category, amount)`,
      [
        newPrices.map((p) => p.showId),
        newPrices.map((p) => p.category),
        newPrices.map((p) => p.amount),
      ],
    );
  }
  return inserted.length;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Refusing to seed demo catalog data with NODE_ENV=production',
    );
  }
  const reset = process.argv.includes('--reset');

  relaxConnectAttemptTimeout();
  const dataSource = new DataSource(typeOrmConfig('catalog'));
  await dataSource.initialize();
  try {
    const now = new Date();
    await dataSource.transaction(async (m) => {
      if (reset) {
        await m.query(
          `TRUNCATE catalog.show_prices, catalog.shows, catalog.seats,
                    catalog.screens, catalog.theatres, catalog.movies`,
        );
        logger.warn(
          'Deleted every catalog movie, theatre, screen, seat and show',
        );
      }
      const movies = await insertMovies(m, now);
      const { theatres, screens, seats } = await insertTheatres(m, now);
      const shows = await insertShows(m, now);
      logger.log(
        `Added ${movies} movies, ${theatres} theatres, ${screens} screens, ` +
          `${seats} seats, ${shows} shows (existing rows left as they were)`,
      );
    });
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err: unknown) => {
  logger.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
