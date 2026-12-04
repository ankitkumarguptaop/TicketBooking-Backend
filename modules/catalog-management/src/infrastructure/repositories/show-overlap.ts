import { ShowOverlaps } from 'modules/catalog-management/src/domain/show/exceptions/exceptions';

/** Postgres exclusion_violation: show_screen_no_overlap_exclude fired. */
const EXCLUSION_VIOLATION = '23P01';

/**
 * Two admins scheduling overlapping shows at the same moment both pass the
 * ShowScheduler check (neither sees the other's uncommitted row); the
 * EXCLUDE constraint rejects the second insert. Report it as the domain
 * error instead of a 500.
 */
export function rethrowOverlap(error: unknown): never {
  if ((error as { code?: string } | null)?.code === EXCLUSION_VIOLATION) {
    throw new ShowOverlaps();
  }
  throw error;
}
