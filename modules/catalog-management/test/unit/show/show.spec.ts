import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import {
  DuplicateSeatCategoryPrice,
  MissingSeatCategoryPrice,
  ScreenHasNoSeats,
  ShowAlreadyCancelled,
  ShowNotCancellable,
  ShowOverlaps,
  ShowStartsInPast,
} from 'modules/catalog-management/src/domain/show/exceptions/exceptions';
import { MovieNotSchedulable } from 'modules/catalog-management/src/domain/movie/exceptions/exceptions';
import { ShowMother } from './show.mother';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const now = new Date('2026-12-04T10:00:00Z');
const after = (ms: number) => new Date(now.getTime() + ms);

describe('Show', () => {
  describe('schedule', () => {
    it('blocks the screen for runtime + 20 min cleaning and records the seat snapshot', () => {
      const mother = new ShowMother(now).withRuntime(150);
      const show = mother.get();

      expect(show.status).toBe(ShowStatus.SCHEDULED);
      expect(show.ends_at.getTime() - show.starts_at.getTime()).toBe(
        150 * MINUTE,
      );
      expect(show.blocked_until.getTime() - show.ends_at.getTime()).toBe(
        20 * MINUTE,
      );
      expect(show.prices.map((price) => price.seat_category)).toEqual([
        SeatCategory.REGULAR,
        SeatCategory.PREMIUM,
      ]);
      expect(show.prices.every((price) => price.show_uuid === show.uuid)).toBe(
        true,
      );

      const [event] = show.getMessages();
      expect(event.getType()).toBe('ticket-booking.show_scheduled');
      const body = event.getBody();
      expect(body.show_uuid).toBe(show.uuid);
      expect(body.seats).toHaveLength(7);
      expect(body.prices).toEqual([
        { category: 'regular', amount_minor: 20000 },
        { category: 'premium', amount_minor: 32000 },
      ]);
      expect(body.currency).toBe('INR');
    });

    it('needs the movie runtime', () => {
      expect(() => new ShowMother(now).withRuntime(null).get()).toThrow(
        MovieNotSchedulable,
      );
    });

    it('needs a screen with seats', () => {
      expect(() => new ShowMother(now).withLayout([]).get()).toThrow(
        ScreenHasNoSeats,
      );
    });

    it('only in the future', () => {
      expect(() => new ShowMother(now).startsIn(0).get()).toThrow(
        ShowStartsInPast,
      );
      expect(() => new ShowMother(now).startsIn(-HOUR).get()).toThrow(
        ShowStartsInPast,
      );
    });

    it('needs a price for every seat category on the screen', () => {
      const mother = new ShowMother(now).withPrices([
        { category: SeatCategory.REGULAR, amount_minor: 20000 },
      ]);

      expect(() => mother.get()).toThrow(MissingSeatCategoryPrice);
    });

    it('rejects the same category priced twice', () => {
      const mother = new ShowMother(now).withPrices([
        { category: SeatCategory.REGULAR, amount_minor: 20000 },
        { category: SeatCategory.REGULAR, amount_minor: 25000 },
        { category: SeatCategory.PREMIUM, amount_minor: 32000 },
      ]);

      expect(() => mother.get()).toThrow(DuplicateSeatCategoryPrice);
    });

    it('may price a category the screen does not have', () => {
      const mother = new ShowMother(now).withPrices([
        { category: SeatCategory.REGULAR, amount_minor: 20000 },
        { category: SeatCategory.PREMIUM, amount_minor: 32000 },
        { category: SeatCategory.RECLINER, amount_minor: 55000 },
      ]);

      expect(() => mother.get()).not.toThrow();
    });

    it('rejects a slot that overlaps another show incl. its cleaning gap', () => {
      const mother = new ShowMother(now).startsIn(72 * HOUR);
      const starts_at = mother.startsAt();

      // Previous show is still being cleaned when this one would start.
      mother.withShowsOnScreen([
        {
          starts_at: new Date(starts_at.getTime() - 3 * HOUR),
          blocked_until: new Date(starts_at.getTime() + MINUTE),
        },
      ]);

      expect(() => mother.get()).toThrow(ShowOverlaps);
    });

    it('allows a show to start exactly when the previous cleaning ends', () => {
      const mother = new ShowMother(now).startsIn(72 * HOUR);
      const starts_at = mother.startsAt();
      mother.withShowsOnScreen([
        {
          starts_at: new Date(starts_at.getTime() - 3 * HOUR),
          blocked_until: starts_at,
        },
      ]);

      expect(() => mother.get()).not.toThrow();
    });
  });

  describe('cancel', () => {
    it('cancels a scheduled show and records ShowCancelled for booking', () => {
      const show = new ShowMother(now).get();

      show.cancel(after(HOUR), 'Projector broke');

      expect(show.status).toBe(ShowStatus.CANCELLED);
      expect(show.cancelled_at).toEqual(after(HOUR));
      expect(show.cancel_reason).toBe('Projector broke');
      const cancelled = show.getMessages()[1];
      expect(cancelled.getType()).toBe('ticket-booking.show_cancelled');
      expect(cancelled.getBody()).toMatchObject({
        show_uuid: show.uuid,
        screen_uuid: show.screen_uuid,
        reason: 'Projector broke',
      });
    });

    it('cannot cancel twice', () => {
      const show = new ShowMother(now).get();
      show.cancel(after(HOUR));

      expect(() => show.cancel(after(2 * HOUR))).toThrow(ShowAlreadyCancelled);
    });

    it('cannot cancel a show that has started', () => {
      const show = new ShowMother(now).startsIn(2 * HOUR).get();

      expect(() => show.cancel(after(2 * HOUR))).toThrow(ShowNotCancellable);
    });
  });
});
