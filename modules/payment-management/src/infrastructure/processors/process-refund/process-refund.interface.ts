/** Body of ticket-booking.process_refund (ProcessRefundCommand.getBody()). */
export interface ProcessRefundBody {
  payment_uuid: string;
  refund_uuid: string;
}
