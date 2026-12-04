import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { ShowCancellationProgress } from '../../../features/get-show-cancellation/get-show-cancellation.handler';
import { ShowCancellationResponse } from '../responses/show-cancellation.response';

export class ShowCancellationTransformer extends Transformer<
  ShowCancellationProgress,
  ShowCancellationResponse
> {
  transform(progress: ShowCancellationProgress): ShowCancellationResponse {
    const { show, remaining_bookings } = progress;
    const affected = show.affected_booking_count;

    return {
      show_uuid: show.uuid,
      status: remaining_bookings === 0 ? 'completed' : 'in_progress',
      reason: show.cancel_reason,
      cancelled_at: show.cancelled_at,
      affected_bookings: affected,
      settled_bookings: Math.max(affected - remaining_bookings, 0),
      remaining_bookings,
    };
  }
}
