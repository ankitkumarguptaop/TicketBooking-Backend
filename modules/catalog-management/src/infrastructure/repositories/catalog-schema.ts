/** Quoted schema name for raw SQL (read side); set per environment. */
export const catalogSchema = (): string =>
  `"${process.env.DB_CATALOG_MANAGEMENT_SCHEMA ?? 'public'}"`;

/** `%` and `_` typed by a user are literal characters, not wildcards. */
export const escapeLike = (value: string): string =>
  value.replace(/[\\%_]/g, (char) => `\\${char}`);

/**
 * MikroORM's postgres driver turns off pg's date parsing, so raw
 * `execute()` gives timestamptz columns back as strings.
 */
export const toDate = (value: Date | string): Date =>
  value instanceof Date ? value : new Date(value);

export interface Page<T> {
  total: number;
  page: number;
  limit: number;
  rows: T[];
}
