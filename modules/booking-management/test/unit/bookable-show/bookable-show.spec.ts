import { faker } from '@faker-js/faker';
import { BookableShow } from 'modules/booking-management/src/domain/bookable-show/bookable-show';
import { BookableShowStatus } from 'modules/booking-management/src/domain/bookable-show/enums/bookable-show-status.enum';
import { ShowNotBookable } from 'modules/booking-management/src/domain/booking/exceptions/exceptions';

const HOUR = 60 * 60 * 1000;
const now = new Date('2026-12-04T10:00:00Z');
const after = (ms: number) => new Date(now.getTime() + ms);

const onSale = () =>
  BookableShow.onSale({
    show_uuid: faker.string.uuid(),
    screen_uuid: faker.string.uuid(),
    starts_at: after(72 * HOUR),
    ends_at: after(75 * HOUR),
    now,
  });

describe('BookableShow', () => {
  it('starts on sale and bookable until it starts', () => {
    const show = onSale();

    expect(show.status).toBe(BookableShowStatus.ON_SALE);
    expect(() => show.assertBookable(after(HOUR))).not.toThrow();
    expect(() => show.assertBookable(after(72 * HOUR))).toThrow(
      ShowNotBookable,
    );
  });

  it('cancel stops sales and asks for each booking to be settled', () => {
    const show = onSale();
    const booking_uuids = [faker.string.uuid(), faker.string.uuid()];

    show.cancel(after(HOUR), 'Projector broke', booking_uuids);

    expect(show.isCancelled()).toBe(true);
    expect(show.affected_booking_count).toBe(2);
    expect(() => show.assertBookable(after(HOUR))).toThrow(ShowNotBookable);
    expect(show.getMessages().map((message) => message.getType())).toEqual([
      'ticket-booking.cancel_booking_for_show',
      'ticket-booking.cancel_booking_for_show',
    ]);
    expect(show.getMessages().map((message) => message.getBody())).toEqual(
      booking_uuids.map((booking_uuid) => ({
        booking_uuid,
        show_uuid: show.uuid,
        reason: 'Projector broke',
      })),
    );
  });

  it('cancelling twice fans out only once', () => {
    const show = onSale();
    show.cancel(after(HOUR), null, [faker.string.uuid()]);

    show.cancel(after(2 * HOUR), null, [faker.string.uuid()]);

    expect(show.getMessages()).toHaveLength(1);
    expect(show.cancelled_at).toEqual(after(HOUR));
  });

  it('a show with no bookings is cancelled without commands', () => {
    const show = onSale();

    show.cancel(after(HOUR), null, []);

    expect(show.isCancelled()).toBe(true);
    expect(show.getMessages()).toEqual([]);
  });
});
