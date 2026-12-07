import { Injectable } from '@nestjs/common';
import type {
  PayableBooking,
  PayableBookings,
} from 'modules/shared/infrastructure/payable-booking/payable-booking.port';
import { BookingRepository } from '../repositories/booking.repository';
import { BookingStatus } from '../../domain/booking/enums/booking-status.enum';

/** booking-management's side of the PayableBookings port. */
@Injectable()
export class MikroOrmPayableBookings implements PayableBookings {
  constructor(private readonly bookingRepository: BookingRepository) {}

  async findForPayment(booking_uuid: string): Promise<PayableBooking | null> {
    const booking = await this.bookingRepository.findOne({
      uuid: booking_uuid,
    });
    if (!booking) return null;

    return {
      booking_uuid: booking.uuid,
      user_uuid: booking.user_uuid,
      is_pending: booking.status === BookingStatus.PENDING,
      hold_expires_at: booking.hold_expires_at,
      amount_minor: booking.total_amount_minor,
      currency: booking.currency,
    };
  }
}
