import { createHash } from 'node:crypto';
import { Seeder } from '@mikro-orm/seeder';
import { EntityManager, Knex } from '@mikro-orm/postgresql';
import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';
import { MovieCertificateType } from '../types/movie-certificate.type';
import { SeatCategoryType } from '../types/seat-category.type';
import { ShowStatusType } from '../types/show-status.type';
import {
  CATALOG_MANAGEMENT_EXCHANGE,
  CATALOG_MANAGEMENT_ROUTING_KEY,
} from '../../message-bus/catalog-management.message-destination';

/**
 * Demo catalog for the user app (there is no admin side yet): 8 movies,
 * 7 theatres in 6 cities, 15 screens with seat layouts, and 4 shows a day on
 * every screen for SEED_SHOW_DAYS days from today (default 14), each with a
 * price per seat category. Booking copies a show's seats in on its first
 * seat-map read, so nothing else is needed to book.
 *
 * Safe to run again: rows have fixed uuids and existing ones are left alone,
 * so a rerun only adds the days that are new. Run it again every week or so
 * to keep shows bookable. Refuses to run with NODE_ENV=production.
 *
 *   npm run seed:run -- --contextName=catalog-management
 */
const LOCAL_OFFSET = '+05:30'; // Asia/Kolkata, no DST
const DAYS_AHEAD = Math.min(
  Math.max(Number(process.env.SEED_SHOW_DAYS) || 14, 1),
  60,
);
const CLEANING_GAP_MINUTES = 20;
const SHOW_SLOTS = ['10:00', '13:30', '17:00', '20:30'];

const PRICES: Record<SeatCategory, number> = {
  [SeatCategory.REGULAR]: 200,
  [SeatCategory.PREMIUM]: 320,
  [SeatCategory.RECLINER]: 550,
};

/** Same key, same uuid (v5-style): reruns don't duplicate anything. */
function seedUuid(key: string): string {
  const h = createHash('sha1').update(`catalog-demo:${key}`).digest('hex');
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

interface DemoMovie {
  key: string;
  title: string;
  description: string;
  genres: string[];
  language: string;
  runtime_minutes: number;
  certificate: MovieCertificate;
  release_date: string;
}

const MOVIES: DemoMovie[] = [
  {
    key: 'monsoon-express',
    title: 'Monsoon Express',
    description:
      'A night train, a missing diamond and nine strangers who all have a reason to lie.',
    genres: ['THRILLER', 'MYSTERY'],
    language: 'hi',
    runtime_minutes: 142,
    certificate: MovieCertificate.UA_13,
    release_date: '2026-11-20',
  },
  {
    key: 'orbit-of-silence',
    title: 'Orbit of Silence',
    description:
      'The last crew of a failing space station must choose who goes home.',
    genres: ['SCI_FI', 'DRAMA'],
    language: 'en',
    runtime_minutes: 158,
    certificate: MovieCertificate.UA_13,
    release_date: '2026-11-13',
  },
  {
    key: 'kaveri-kings',
    title: 'Kaveri Kings',
    description:
      'Two rival boat-racing families, one festival, and a feud three generations old.',
    genres: ['ACTION', 'DRAMA'],
    language: 'ta',
    runtime_minutes: 171,
    certificate: MovieCertificate.UA_16,
    release_date: '2026-11-27',
  },
  {
    key: 'pixel-pals',
    title: 'Pixel Pals',
    description:
      'A lonely robot vacuum and a stray cat team up to save their apartment block.',
    genres: ['ANIMATION', 'FAMILY', 'COMEDY'],
    language: 'en',
    runtime_minutes: 96,
    certificate: MovieCertificate.U,
    release_date: '2026-11-06',
  },
  {
    key: 'shaadi-season',
    title: 'Shaadi Season',
    description:
      'A wedding planner books five weddings on the same weekend. What could go wrong?',
    genres: ['COMEDY', 'ROMANCE'],
    language: 'hi',
    runtime_minutes: 128,
    certificate: MovieCertificate.UA_7,
    release_date: '2026-10-30',
  },
  {
    key: 'red-ledger',
    title: 'The Red Ledger',
    description:
      'An honest accountant finds the one page of the books nobody was meant to read.',
    genres: ['CRIME', 'THRILLER'],
    language: 'te',
    runtime_minutes: 149,
    certificate: MovieCertificate.A,
    release_date: '2026-11-21',
  },
  {
    key: 'hills-remember',
    title: 'The Hills Remember',
    description:
      'A grandmother walks her granddaughter back to the village she fled in 1971.',
    genres: ['DRAMA', 'HISTORY'],
    language: 'bn',
    runtime_minutes: 133,
    certificate: MovieCertificate.U,
    release_date: '2026-10-23',
  },
  {
    key: 'midnight-shift',
    title: 'Midnight Shift',
    description:
      'Something keeps calling the hospital switchboard from a ward that was closed in 1998.',
    genres: ['HORROR'],
    language: 'ml',
    runtime_minutes: 118,
    certificate: MovieCertificate.A,
    release_date: '2026-11-14',
  },
];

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
    key: 'hyderabad-banjara-hills',
    name: 'Reel Talkies: Banjara Hills',
    city: 'Hyderabad',
    address: 'Road No. 1, Banjara Hills, Hyderabad 500034',
    screens: [
      { name: 'Screen 1', layout: 'premium' },
      { name: 'Screen 2', layout: 'standard' },
    ],
  },
  {
    key: 'chennai-velachery',
    name: 'Balcony Cinemas: Velachery',
    city: 'Chennai',
    address: 'Phoenix Marketcity, Velachery Main Road, Chennai 600042',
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
  grid_row: number;
  grid_col: number;
}

const LAYOUTS: Record<
  LayoutName,
  {
    rows: number;
    seats_per_row: number;
    aisle_after: number[];
    premium_from: number;
    recliners: number;
  }
> = {
  compact: {
    rows: 8,
    seats_per_row: 12,
    aisle_after: [6],
    premium_from: 6,
    recliners: 0,
  },
  standard: {
    rows: 11,
    seats_per_row: 16,
    aisle_after: [4, 12],
    premium_from: 7,
    recliners: 8,
  },
  premium: {
    rows: 12,
    seats_per_row: 20,
    aisle_after: [5, 15],
    premium_from: 8,
    recliners: 10,
  },
};

const ROW_LABELS = 'ABCDEFGHJKLMNPQRST'; // I and O skipped, as in most cinemas

/** Rows front to back; an aisle is an empty grid column; recliners in a last, wider-spaced row. */
function buildLayout(name: LayoutName): SeatSpec[] {
  const layout = LAYOUTS[name];
  const seats: SeatSpec[] = [];
  for (let r = 0; r < layout.rows; r++) {
    let col = 0;
    for (let n = 1; n <= layout.seats_per_row; n++) {
      seats.push({
        row: ROW_LABELS[r],
        number: n,
        category:
          r >= layout.premium_from
            ? SeatCategory.PREMIUM
            : SeatCategory.REGULAR,
        grid_row: r,
        grid_col: col,
      });
      col += layout.aisle_after.includes(n) ? 2 : 1;
    }
  }
  if (layout.recliners > 0) {
    const grid_row = layout.rows + 1;
    const row_width = layout.seats_per_row + layout.aisle_after.length;
    const start = Math.max(
      0,
      Math.floor((row_width - layout.recliners * 2) / 2),
    );
    for (let n = 1; n <= layout.recliners; n++) {
      seats.push({
        row: ROW_LABELS[layout.rows],
        number: n,
        category: SeatCategory.RECLINER,
        grid_row,
        grid_col: start + (n - 1) * 2,
      });
    }
  }
  return seats;
}

/** YYYY-MM-DD in India, `offset_days` from now. */
function localDate(now: Date, offset_days: number): string {
  const shifted = new Date(
    now.getTime() + (5.5 * 60 + offset_days * 24 * 60) * 60_000,
  );
  return shifted.toISOString().slice(0, 10);
}

const certificateType = new MovieCertificateType();
const seatCategoryType = new SeatCategoryType();
const showStatusType = new ShowStatusType();

export class CatalogDemoSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'Refusing to seed demo catalog data with NODE_ENV=production',
      );
    }

    const schema = process.env.DB_CATALOG_MANAGEMENT_SCHEMA ?? 'public';
    const knex = em.getKnex();
    const now = new Date();

    await knex.transaction(async (trx) => {
      const table = (name: string) => trx.withSchema(schema).table(name);

      await table('movie')
        .insert(
          MOVIES.map((movie) => ({
            uuid: seedUuid(`movie:${movie.key}`),
            title: movie.title,
            description: movie.description,
            genres: movie.genres,
            language: movie.language,
            runtime_minutes: movie.runtime_minutes,
            certificate: certificateType.convertToDatabaseValue(
              movie.certificate,
            ),
            release_date: movie.release_date,
            poster_url: `https://picsum.photos/seed/${movie.key}/400/600`,
          })),
        )
        .onConflict('uuid')
        .ignore();

      for (const theatre of THEATRES) {
        const theatre_uuid = seedUuid(`theatre:${theatre.key}`);
        await table('theatre')
          .insert({
            uuid: theatre_uuid,
            name: theatre.name,
            city: theatre.city,
            address: theatre.address,
          })
          .onConflict('uuid')
          .ignore();

        for (const screen of theatre.screens) {
          const screen_key = `screen:${theatre.key}:${screen.name}`;
          const screen_uuid = seedUuid(screen_key);
          await table('screen')
            .insert({ uuid: screen_uuid, theatre_uuid, name: screen.name })
            .onConflict('uuid')
            .ignore();

          await table('seat')
            .insert(
              buildLayout(screen.layout).map((seat) => ({
                uuid: seedUuid(`${screen_key}:${seat.row}${seat.number}`),
                screen_uuid,
                row_label: seat.row,
                seat_number: seat.number,
                category: seatCategoryType.convertToDatabaseValue(
                  seat.category,
                ),
                grid_row: seat.grid_row,
                grid_col: seat.grid_col,
              })),
            )
            .onConflict()
            .ignore();
        }
      }

      const screens = THEATRES.flatMap((theatre) =>
        theatre.screens.map((screen) => ({
          key: `screen:${theatre.key}:${screen.name}`,
          layout: screen.layout,
        })),
      );

      for (let day = 0; day < DAYS_AHEAD; day++) {
        const date = localDate(now, day);
        for (const [screen_index, screen] of screens.entries()) {
          const categories = [
            ...new Set(buildLayout(screen.layout).map((seat) => seat.category)),
          ];

          for (const [slot_index, slot] of SHOW_SLOTS.entries()) {
            const starts_at = new Date(`${date}T${slot}:00${LOCAL_OFFSET}`);
            if (starts_at <= now) continue; // already started: nobody can book it

            const movie =
              MOVIES[(screen_index + slot_index * 3 + day) % MOVIES.length];
            const ends_at = new Date(
              starts_at.getTime() + movie.runtime_minutes * 60_000,
            );
            const show_uuid = seedUuid(`show:${screen.key}:${date}:${slot}`);

            const inserted = await table('show')
              .insert({
                uuid: show_uuid,
                movie_uuid: seedUuid(`movie:${movie.key}`),
                screen_uuid: seedUuid(screen.key),
                starts_at,
                ends_at,
                blocked_until: new Date(
                  ends_at.getTime() + CLEANING_GAP_MINUTES * 60_000,
                ),
                status: showStatusType.convertToDatabaseValue(
                  ShowStatus.SCHEDULED,
                ),
              })
              .onConflict('uuid')
              .ignore()
              .returning('uuid');
            if (!inserted.length) continue;

            const evening = slot_index >= 2 ? 1.2 : 1;
            await table('show_price').insert(
              categories.map((category) => ({
                show_uuid,
                seat_category:
                  seatCategoryType.convertToDatabaseValue(category),
                amount_minor: Math.round(PRICES[category] * evening) * 100,
                currency: 'INR',
              })),
            );
          }
        }
      }

      await queueShowScheduledMessages(trx, schema, now);
    });
  }
}

/**
 * TESTING ONLY, goes away with this seeder. Writes a pending
 * ticket-booking.show_scheduled outbox message for every upcoming scheduled
 * show that has none yet, shaped like ShowScheduledEvent (the full seat + price snapshot), so
 * `dispatch-messages --module catalog-management` publishes them and the
 * booking consumer can create each show's seats. Covers shows from earlier
 * runs too; a rerun adds nothing twice. In the real flow only
 * Show.schedule() -> ScheduleShowHandler writes this message.
 */
const SHOW_SCHEDULED = 'ticket-booking.show_scheduled';

/** smallint seat category -> its SeatCategory name, as the event carries it. */
const CATEGORY_NAME_SQL = (column: string): string =>
  `case ${column} ${Object.values(SeatCategory)
    .map(
      (category) =>
        `when ${seatCategoryType.convertToDatabaseValue(category)} then '${category}'`,
    )
    .join(' ')} end`;

async function queueShowScheduledMessages(
  trx: Knex.Transaction,
  schema: string,
  now: Date,
): Promise<void> {
  const app_id = process.env.APP_NAME || 'ticket-booking';
  const headers = { type: SHOW_SCHEDULED, content_type: 'application/json' };

  await trx.raw(
    `
    insert into ??.outbox_message
      (message_id, exchange, routing_key, type, headers, properties, body)
    select
      m.message_id, ?, ?, ?, ?::json,
      json_build_object(
        'messageId', m.message_id, 'type', ?::text, 'appId', ?::text,
        'contentType', 'application/json', 'headers', ?::json
      ),
      json_build_object(
        'uuid', m.message_id, 'fired_at', ?::timestamptz,
        'show_uuid', m.uuid, 'movie_uuid', m.movie_uuid,
        'screen_uuid', m.screen_uuid,
        'starts_at', m.starts_at, 'ends_at', m.ends_at,
        'currency', 'INR',
        'prices', (
          select coalesce(json_agg(json_build_object(
                   'category', ${CATEGORY_NAME_SQL('sp.seat_category')},
                   'amount_minor', sp.amount_minor
                 ) order by sp.seat_category), '[]'::json)
            from ??.show_price sp
           where sp.show_uuid = m.uuid
        ),
        'seats', (
          select coalesce(json_agg(json_build_object(
                   'seat_uuid', se.uuid,
                   'row', se.row_label,
                   'number', se.seat_number,
                   'category', ${CATEGORY_NAME_SQL('se.category')},
                   'grid_row', se.grid_row,
                   'grid_col', se.grid_col
                 ) order by se.grid_row, se.grid_col), '[]'::json)
            from ??.seat se
           where se.screen_uuid = m.screen_uuid
        ),
        'scheduled_at', ?::timestamptz
      )
    from (
      select gen_random_uuid() as message_id, s.*
      from ??.show s
      where s.status = ?
        and s.starts_at > ?
        and not exists (
          select 1 from ??.outbox_message o
          where o.type = ? and o.body ->> 'show_uuid' = s.uuid::text
        )
    ) m
    `,
    [
      schema,
      CATALOG_MANAGEMENT_EXCHANGE,
      CATALOG_MANAGEMENT_ROUTING_KEY,
      SHOW_SCHEDULED,
      JSON.stringify(headers),
      SHOW_SCHEDULED,
      app_id,
      JSON.stringify(headers),
      now,
      schema,
      schema,
      now,
      schema,
      showStatusType.convertToDatabaseValue(ShowStatus.SCHEDULED),
      now,
      schema,
      SHOW_SCHEDULED,
    ],
  );
}
