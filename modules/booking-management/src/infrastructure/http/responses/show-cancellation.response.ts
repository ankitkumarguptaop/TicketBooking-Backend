export interface ShowCancellationResponse {
  show_uuid: string;
  /** in_progress until every affected booking is settled. */
  status: 'in_progress' | 'completed';
  reason: string | null;
  cancelled_at: Date | null;
  affected_bookings: number;
  settled_bookings: number;
  remaining_bookings: number;
}
