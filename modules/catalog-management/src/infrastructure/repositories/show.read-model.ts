import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import { ShowStatusType } from '../database/types/show-status.type';
import { SeatCategoryType } from '../database/types/seat-category.type';
import { catalogSchema, Page, toDate } from './catalog-schema';

export interface ShowPriceRecord {
  category: SeatCategory;
  amount_minor: number;
  currency: string;
}

export interface ShowRecord {
  uuid: string;
  movie_uuid: string;
  movie_title: string;
  theatre_uuid: string;
  theatre_name: string;
  screen_uuid: string;
  screen_name: string;
  city: string;
  starts_at: Date;
  ends_at: Date;
  status: ShowStatus;
  prices: ShowPriceRecord[];
  created_at: Date;
}

export interface ShowListCriteria {
  city?: string;
  /** YYYY-MM-DD in the cinema's local time zone. */
  date?: string;
  movie_uuid?: string;
  theatre_uuid?: string;
  screen_uuid?: string;
  page: number;
  limit: number;
}

type ShowRow = Omit<ShowRecord, 'status' | 'prices'> & {
  status: number;
  prices: { category: number; amount_minor: number; currency: string }[];
};

/** Every demo cinema is in India; a show's "date" is the local date. */
const LOCAL_TIME_ZONE = 'Asia/Kolkata';

const showStatusType = new ShowStatusType();
const seatCategoryType = new SeatCategoryType();

@Injectable()
export class ShowReadModel {
  constructor(private readonly em: EntityManager) {}

  async findByUuid(uuid: string): Promise<ShowRecord | null> {
    const [row] = await this.em
      .getConnection()
      .execute<ShowRow[]>(`${this.select()} where s.uuid = ?`, [uuid]);
    return row ? toRecord(row) : null;
  }

  /** Scheduled shows that haven't started yet, soonest first. */
  async searchUpcoming(
    criteria: ShowListCriteria,
    now: Date,
  ): Promise<Page<ShowRecord>> {
    const where = ['s.status = ?', 's.starts_at > ?'];
    const params: unknown[] = [
      showStatusType.convertToDatabaseValue(ShowStatus.SCHEDULED),
      now,
    ];

    if (criteria.city) {
      where.push('lower(t.city) = lower(?)');
      params.push(criteria.city);
    }
    if (criteria.date) {
      where.push(
        `(s.starts_at at time zone '${LOCAL_TIME_ZONE}')::date = ?::date`,
      );
      params.push(criteria.date);
    }
    for (const [column, value] of [
      ['s.movie_uuid', criteria.movie_uuid],
      ['sc.theatre_uuid', criteria.theatre_uuid],
      ['s.screen_uuid', criteria.screen_uuid],
    ] as const) {
      if (value) {
        where.push(`${column} = ?`);
        params.push(value);
      }
    }
    const whereSql = `where ${where.join(' and ')}`;
    const schema = catalogSchema();

    const [{ total }] = await this.em
      .getConnection()
      .execute<{ total: string }[]>(
        `select count(*) as total
         from ${schema}."show" s
         join ${schema}."screen" sc on sc.uuid = s.screen_uuid
         join ${schema}."theatre" t on t.uuid = sc.theatre_uuid
         ${whereSql}`,
        params,
      );
    const rows = await this.em.getConnection().execute<ShowRow[]>(
      `${this.select()} ${whereSql}
       order by s.starts_at asc, s.id asc
       limit ? offset ?`,
      [...params, criteria.limit, (criteria.page - 1) * criteria.limit],
    );

    return {
      total: Number(total),
      page: criteria.page,
      limit: criteria.limit,
      rows: rows.map(toRecord),
    };
  }

  private select(): string {
    const schema = catalogSchema();
    return `
      select s.uuid, s.movie_uuid, m.title as movie_title,
             t.uuid as theatre_uuid, t.name as theatre_name,
             s.screen_uuid, sc.name as screen_name, t.city,
             s.starts_at, s.ends_at, s.status, s.created_at,
             coalesce(p.prices, '[]'::json) as prices
        from ${schema}."show" s
        join ${schema}."movie" m on m.uuid = s.movie_uuid
        join ${schema}."screen" sc on sc.uuid = s.screen_uuid
        join ${schema}."theatre" t on t.uuid = sc.theatre_uuid
        left join lateral (
          select json_agg(
                   json_build_object(
                     'category', sp.seat_category,
                     'amount_minor', sp.amount_minor,
                     'currency', sp.currency
                   ) order by sp.amount_minor
                 ) as prices
            from ${schema}."show_price" sp
           where sp.show_uuid = s.uuid
        ) p on true`;
  }
}

function toRecord(row: ShowRow): ShowRecord {
  return {
    ...row,
    starts_at: toDate(row.starts_at),
    ends_at: toDate(row.ends_at),
    created_at: toDate(row.created_at),
    status: showStatusType.convertToJSValue(row.status),
    prices: row.prices.map((price) => ({
      ...price,
      category: seatCategoryType.convertToJSValue(price.category),
    })),
  };
}
