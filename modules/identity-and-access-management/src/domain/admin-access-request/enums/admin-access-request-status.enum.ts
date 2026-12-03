/**
 * pending ──approve──▶ approved
 *    │ └───reject───▶ rejected
 *    └─────cancel───▶ cancelled   (by the requester)
 * The last three are final.
 */
export enum AdminAccessRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}
