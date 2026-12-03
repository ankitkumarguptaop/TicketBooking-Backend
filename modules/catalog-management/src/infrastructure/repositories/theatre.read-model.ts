import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import { SeatCategoryType } from '../database/types/seat-category.type';
import { catalogSchema, escapeLike, Page, toDate } from './catalog-schema';

export interface ScreenSummaryRecord {
  uuid: string;
  name: string;
  seat_count: number;
}

export interface TheatreRecord {
  uuid: string;
  name: string;
  city: string;
  address: string;
  screens: ScreenSummaryRecord[];
  created_at: Date;
  updated_at: Date;
}

export interface SeatRecord {
  uuid: string;
  row: string;
  number: number;
  category: SeatCategory;
  grid_row: number;
  grid_col: number;
}

export interface ScreenLayoutRecord {
  screen_uuid: string;
  theatre_uuid: string;
  name: string;
  seats: SeatRecord[];
}

export interface TheatreListCriteria {
  city?: string;
  search?: string;
  page: number;
  limit: number;
}

const seatCategoryType = new SeatCategoryType();

@Injectable()
export class TheatreReadModel {
  constructor(private readonly em: EntityManager) {}

  async findByUuid(uuid: string): Promise<TheatreRecord | null> {
    const [row] = await this.em
      .getConnection()
      .execute<TheatreRecord[]>(`${this.select()} where t.uuid = ?`, [uuid]);
    return row ? toRecord(row) : null;
  }

  async search(criteria: TheatreListCriteria): Promise<Page<TheatreRecord>> {
    const where: string[] = [];
    const params: unknown[] = [];

    if (criteria.city) {
      where.push('lower(t.city) = lower(?)');
      params.push(criteria.city);
    }
    if (criteria.search) {
      where.push('t.name ilike ?');
      params.push(`%${escapeLike(criteria.search)}%`);
    }
    const whereSql = where.length ? `where ${where.join(' and ')}` : '';

    const [{ total }] = await this.em
      .getConnection()
      .execute<{ total: string }[]>(
        `select count(*) as total from ${catalogSchema()}."theatre" t ${whereSql}`,
        params,
      );
    const rows = await this.em.getConnection().execute<TheatreRecord[]>(
      `${this.select()} ${whereSql}
       order by t.city asc, t.name asc, t.id asc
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

  async findScreenLayout(
    screen_uuid: string,
  ): Promise<ScreenLayoutRecord | null> {
    const connection = this.em.getConnection();
    const [screen] = await connection.execute<
      { uuid: string; theatre_uuid: string; name: string }[]
    >(
      `select uuid, theatre_uuid, name from ${catalogSchema()}."screen" where uuid = ?`,
      [screen_uuid],
    );
    if (!screen) return null;

    const seats = await connection.execute<
      (Omit<SeatRecord, 'category'> & { category: number })[]
    >(
      `select uuid, row_label as row, seat_number as number, category, grid_row, grid_col
         from ${catalogSchema()}."seat"
        where screen_uuid = ?
        order by grid_row, grid_col`,
      [screen_uuid],
    );

    return {
      screen_uuid: screen.uuid,
      theatre_uuid: screen.theatre_uuid,
      name: screen.name,
      seats: seats.map((seat) => ({
        ...seat,
        category: seatCategoryType.convertToJSValue(seat.category),
      })),
    };
  }

  private select(): string {
    const schema = catalogSchema();
    return `
      select t.uuid, t.name, t.city, t.address, t.created_at, t.updated_at,
             coalesce(s.screens, '[]'::json) as screens
        from ${schema}."theatre" t
        left join lateral (
          select json_agg(
                   json_build_object(
                     'uuid', sc.uuid,
                     'name', sc.name,
                     'seat_count', (select count(*)::int from ${schema}."seat" se where se.screen_uuid = sc.uuid)
                   ) order by sc.name
                 ) as screens
            from ${schema}."screen" sc
           where sc.theatre_uuid = t.uuid
        ) s on true`;
  }
}

function toRecord(row: TheatreRecord): TheatreRecord {
  return {
    ...row,
    created_at: toDate(row.created_at),
    updated_at: toDate(row.updated_at),
  };
}
