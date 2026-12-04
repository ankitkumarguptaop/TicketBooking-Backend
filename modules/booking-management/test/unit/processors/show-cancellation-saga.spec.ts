import { faker } from '@faker-js/faker';
import { CreateShowSeatsProcessor } from 'modules/booking-management/src/infrastructure/processors/create-show-seats/create-show-seats.processor';
import { StopShowSalesProcessor } from 'modules/booking-management/src/infrastructure/processors/stop-show-sales/stop-show-sales.processor';
import { CancelBookingForShowProcessor } from 'modules/booking-management/src/infrastructure/processors/cancel-booking-for-show/cancel-booking-for-show.processor';
import { CreateShowSeatsBody } from 'modules/booking-management/src/infrastructure/processors/create-show-seats/create-show-seats.interface';
import { BookableShow } from 'modules/booking-management/src/domain/bookable-show/bookable-show';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';
import { BookingMother } from '../booking/booking.mother';

// Processors run inside a transaction in production; here the decorator is a no-op.
jest.mock('@mikro-orm/core', () => {
  class MockCollection<T> {
    private items: T[] = [];
    public readonly add = jest.fn((item: T) => {
      this.items.push(item);
      return item;
    });
    public readonly getItems = jest.fn(() => this.items);
  }

  return {
    ...jest.requireActual('@mikro-orm/core'),
    Collection: MockCollection,
    Transactional:
      () => (_target: unknown, _key: string, descriptor: PropertyDescriptor) =>
        descriptor,
  };
});

const HOUR = 60 * 60 * 1000;
const now = new Date();
const after = (ms: number) => new Date(now.getTime() + ms);

const repositories = () => {
  const calls: string[] = [];
  const track = <T>(name: string, result?: T) =>
    jest.fn<Promise<T | undefined>, unknown[]>(() => {
      calls.push(name);
      return Promise.resolve(result);
    });

  return {
    calls,
    bookableShowRepository: {
      findByUuid: jest.fn((): Promise<BookableShow | null> =>
        Promise.resolve(null),
      ),
      save: track('show.save'),
    },
    showSeatRepository: {
      ensureForShow: track('seats.ensureForShow'),
      withdrawAvailable: track('seats.withdrawAvailable', 0),
      withdrawForBooking: track('seats.withdrawForBooking'),
    },
    bookingRepository: {
      findUuidsToSettleForShow: jest.fn((): Promise<string[]> => {
        calls.push('bookings.findUuidsToSettleForShow');
        return Promise.resolve([]);
      }),
      findByUuid: jest.fn(),
      save: track('booking.save'),
    },
    outboxMessageRepository: { storeOutboxMessages: track('outbox.store') },
    inboxMessageRepository: { storeInboxMessage: track('inbox.store') },
  };
};

const onSaleShow = (show_uuid = faker.string.uuid()) =>
  BookableShow.onSale({
    show_uuid,
    screen_uuid: faker.string.uuid(),
    starts_at: after(72 * HOUR),
    ends_at: after(75 * HOUR),
    now,
  });

const scheduledBody = (): CreateShowSeatsBody => ({
  show_uuid: faker.string.uuid(),
  movie_uuid: faker.string.uuid(),
  screen_uuid: faker.string.uuid(),
  starts_at: after(72 * HOUR).toISOString(),
  ends_at: after(75 * HOUR).toISOString(),
  currency: 'INR',
  prices: [{ category: 'regular', amount_minor: 20000 }],
  seats: [
    {
      seat_uuid: faker.string.uuid(),
      row: 'A',
      number: 1,
      category: 'regular',
      grid_row: 0,
      grid_col: 0,
    },
    {
      seat_uuid: faker.string.uuid(),
      row: 'R',
      number: 1,
      category: 'recliner',
      grid_row: 1,
      grid_col: 0,
    },
  ],
  scheduled_at: now.toISOString(),
});

describe('CreateShowSeatsProcessor', () => {
  const build = (repos: ReturnType<typeof repositories>) =>
    new CreateShowSeatsProcessor(
      repos.bookableShowRepository as any,
      repos.showSeatRepository as any,
      repos.inboxMessageRepository as any,
    );

  it('records the show and puts its priced seats on sale from the event', async () => {
    const repos = repositories();
    const body = scheduledBody();

    await build(repos).handle({ messageId: faker.string.uuid(), body });

    expect(repos.calls).toEqual([
      'show.save',
      'seats.ensureForShow',
      'inbox.store',
    ]);
    const [show_uuid, seeds] = repos.showSeatRepository.ensureForShow.mock
      .calls[0] as [
      string,
      { seat_uuid: string; price_amount_minor: number }[],
    ];
    expect(show_uuid).toBe(body.show_uuid);
    // The recliner has no price: not sold.
    expect(seeds).toHaveLength(1);
    expect(seeds[0]).toMatchObject({
      seat_uuid: body.seats[0].seat_uuid,
      price_amount_minor: 20000,
      currency: 'INR',
    });
  });

  it('puts nothing on sale when ShowCancelled overtook it', async () => {
    const repos = repositories();
    const body = scheduledBody();
    const cancelled = onSaleShow(body.show_uuid);
    cancelled.cancel(now, null, []);
    repos.bookableShowRepository.findByUuid.mockResolvedValue(cancelled);

    await build(repos).handle({ messageId: faker.string.uuid(), body });

    expect(repos.calls).toEqual(['inbox.store']);
  });
});

describe('StopShowSalesProcessor', () => {
  const build = (repos: ReturnType<typeof repositories>) =>
    new StopShowSalesProcessor(
      repos.bookableShowRepository as any,
      repos.showSeatRepository as any,
      repos.bookingRepository as any,
      repos.outboxMessageRepository as any,
      repos.inboxMessageRepository as any,
    );

  const cancelledBody = (show_uuid: string) => ({
    show_uuid,
    screen_uuid: faker.string.uuid(),
    starts_at: after(72 * HOUR).toISOString(),
    ends_at: after(75 * HOUR).toISOString(),
    reason: 'Projector broke',
    cancelled_at: now.toISOString(),
  });

  it('withdraws free seats BEFORE reading the bookings, then fans out one command each', async () => {
    const repos = repositories();
    const show = onSaleShow();
    repos.bookableShowRepository.findByUuid.mockResolvedValue(show);
    const booking_uuids = [faker.string.uuid(), faker.string.uuid()];
    repos.bookingRepository.findUuidsToSettleForShow.mockImplementation(() => {
      repos.calls.push('bookings.findUuidsToSettleForShow');
      return Promise.resolve(booking_uuids);
    });

    await build(repos).handle({
      messageId: faker.string.uuid(),
      body: cancelledBody(show.uuid),
    });

    expect(repos.calls).toEqual([
      'seats.withdrawAvailable',
      'bookings.findUuidsToSettleForShow',
      'show.save',
      'outbox.store',
      'inbox.store',
    ]);
    expect(show.isCancelled()).toBe(true);
    const [messages] = repos.outboxMessageRepository.storeOutboxMessages.mock
      .calls[0] as [{ getBody(): { booking_uuid: string } }[]];
    expect(messages.map((message) => message.getBody().booking_uuid)).toEqual(
      booking_uuids,
    );
  });

  it('records a show it never saw as cancelled (ShowCancelled before ShowScheduled)', async () => {
    const repos = repositories();
    const show_uuid = faker.string.uuid();

    await build(repos).handle({
      messageId: faker.string.uuid(),
      body: cancelledBody(show_uuid),
    });

    const [saved] = repos.bookableShowRepository.save.mock.calls[0] as [
      BookableShow,
    ];
    expect(saved.uuid).toBe(show_uuid);
    expect(saved.isCancelled()).toBe(true);
  });

  it('does not fan out again for a show that is already cancelled', async () => {
    const repos = repositories();
    const show = onSaleShow();
    show.cancel(now, null, []);
    repos.bookableShowRepository.findByUuid.mockResolvedValue(show);

    await build(repos).handle({
      messageId: faker.string.uuid(),
      body: cancelledBody(show.uuid),
    });

    expect(repos.calls).toEqual(['inbox.store']);
  });
});

describe('CancelBookingForShowProcessor', () => {
  const build = (repos: ReturnType<typeof repositories>) =>
    new CancelBookingForShowProcessor(
      repos.bookingRepository as any,
      repos.showSeatRepository as any,
      repos.outboxMessageRepository as any,
      repos.inboxMessageRepository as any,
    );

  it('refunds a confirmed booking in full and withdraws its seats', async () => {
    const repos = repositories();
    const booking = new BookingMother(now).get();
    booking.confirm(now);
    repos.bookingRepository.findByUuid.mockResolvedValue(booking);

    await build(repos).handle({
      messageId: faker.string.uuid(),
      body: {
        booking_uuid: booking.uuid,
        show_uuid: booking.show_uuid,
        reason: 'Projector broke',
      },
    });

    expect(booking.status).toBe(BookingStatus.CANCELLED);
    expect(booking.refund_amount_minor).toBe(booking.total_amount_minor);
    expect(repos.calls).toEqual([
      'booking.save',
      'seats.withdrawForBooking',
      'outbox.store',
      'seats.withdrawAvailable',
      'inbox.store',
    ]);
  });

  it('still finishes (and withdraws stray seats) when the booking is gone', async () => {
    const repos = repositories();
    repos.bookingRepository.findByUuid.mockResolvedValue(null);

    await build(repos).handle({
      messageId: faker.string.uuid(),
      body: {
        booking_uuid: faker.string.uuid(),
        show_uuid: faker.string.uuid(),
        reason: null,
      },
    });

    expect(repos.calls).toEqual(['seats.withdrawAvailable', 'inbox.store']);
  });
});
