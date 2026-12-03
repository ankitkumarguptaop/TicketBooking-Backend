import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';
import { MovieCertificateType } from '../database/types/movie-certificate.type';
import { catalogSchema, escapeLike, Page, toDate } from './catalog-schema';

export interface MovieRecord {
  uuid: string;
  title: string;
  description: string | null;
  genres: string[];
  language: string | null;
  runtime_minutes: number | null;
  certificate: MovieCertificate | null;
  release_date: string | null;
  poster_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MovieListCriteria {
  search?: string;
  language?: string;
  genre?: string;
  certificate?: MovieCertificate;
  page: number;
  limit: number;
}

type MovieRow = Omit<MovieRecord, 'certificate'> & {
  certificate: number | null;
};

const certificateType = new MovieCertificateType();

/**
 * Read side of movies: flat rows straight from SQL, no aggregate.
 * (The Movie aggregate and its repository are still to be written.)
 */
@Injectable()
export class MovieReadModel {
  constructor(private readonly em: EntityManager) {}

  async findByUuid(uuid: string): Promise<MovieRecord | null> {
    const [row] = await this.em
      .getConnection()
      .execute<MovieRow[]>(`${this.select()} where m.uuid = ?`, [uuid]);
    return row ? toRecord(row) : null;
  }

  async search(criteria: MovieListCriteria): Promise<Page<MovieRecord>> {
    const where: string[] = [];
    const params: unknown[] = [];

    if (criteria.search) {
      where.push('m.title ilike ?');
      params.push(`%${escapeLike(criteria.search)}%`);
    }
    if (criteria.language) {
      where.push('m.language = ?');
      params.push(criteria.language);
    }
    if (criteria.genre) {
      where.push('? = any (m.genres)');
      params.push(criteria.genre);
    }
    if (criteria.certificate) {
      where.push('m.certificate = ?');
      params.push(certificateType.convertToDatabaseValue(criteria.certificate));
    }
    const whereSql = where.length ? `where ${where.join(' and ')}` : '';

    const [{ total }] = await this.em
      .getConnection()
      .execute<{ total: string }[]>(
        `select count(*) as total from ${catalogSchema()}."movie" m ${whereSql}`,
        params,
      );
    const rows = await this.em.getConnection().execute<MovieRow[]>(
      `${this.select()} ${whereSql}
       order by m.release_date desc nulls last, m.title asc, m.id asc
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
    return `
      select m.uuid, m.title, m.description, m.genres, m.language,
             m.runtime_minutes, m.certificate,
             to_char(m.release_date, 'YYYY-MM-DD') as release_date,
             m.poster_url, m.created_at, m.updated_at
        from ${catalogSchema()}."movie" m`;
  }
}

function toRecord(row: MovieRow): MovieRecord {
  return {
    ...row,
    created_at: toDate(row.created_at),
    updated_at: toDate(row.updated_at),
    certificate:
      row.certificate === null
        ? null
        : certificateType.convertToJSValue(row.certificate),
  };
}
