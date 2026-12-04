import { ArrayType, EntitySchema } from '@mikro-orm/core';
import { Movie } from 'modules/catalog-management/src/domain/movie/movie';
import { MovieCertificateType } from '../types/movie-certificate.type';

export const MovieEntity = new EntitySchema<Movie>({
  class: Movie,
  tableName: 'movie',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    title: { type: 'varchar', length: 200 },
    description: { type: 'text', nullable: true },
    genres: { type: ArrayType, columnType: 'varchar(30)[]' },
    language: { type: 'varchar', length: 2, nullable: true },
    runtime_minutes: { type: 'integer', nullable: true },
    certificate: { type: MovieCertificateType, nullable: true },
    /** YYYY-MM-DD */
    release_date: { type: 'date', nullable: true },
    poster_url: { type: 'varchar', length: 2048, nullable: true },
    version: { type: 'integer', version: true },
    created_at: {
      type: 'datetime',
      onCreate: () => new Date(),
    },
    updated_at: {
      type: 'datetime',
      onCreate: () => new Date(),
      onUpdate: () => new Date(),
    },
  },
});
