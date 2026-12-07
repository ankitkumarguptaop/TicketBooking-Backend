/** Body of ticket-booking.payment_succeeded (payment-management's PaymentSucceededEvent). */
export interface PaymentSucceededBody {
  payment_uuid: string;
  booking_uuid: string;
  user_uuid: string;
  amount_minor: number;
  currency: string;
  paid_at: string;
}
