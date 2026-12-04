import { faker } from '@faker-js/faker';
import { Screen } from 'modules/catalog-management/src/domain/screen/screen';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import { SeatSpec } from 'modules/catalog-management/src/domain/screen/interfaces/screen';
import {
  DuplicateSeatLabel,
  InvalidScreenName,
  ScreenHasShows,
  ScreenLayoutLocked,
  SeatPositionTaken,
} from 'modules/catalog-management/src/domain/screen/exceptions/exceptions';

const now = new Date('2026-12-04T10:00:00Z');
const later = new Date('2026-12-05T10:00:00Z');

const add = () =>
  Screen.add({ theatre_uuid: faker.string.uuid(), name: ' Audi 1 ', now });

const seat = (
  row: string,
  number: number,
  grid_row: number,
  grid_col: number,
  category = SeatCategory.REGULAR,
): SeatSpec => ({ row, number, category, grid_row, grid_col });

describe('Screen', () => {
  it('starts empty, with a trimmed name', () => {
    const screen = add();

    expect(screen.name).toBe('Audi 1');
    expect(screen.seats).toEqual([]);
  });

  it('needs a name', () => {
    expect(() =>
      Screen.add({ theatre_uuid: faker.string.uuid(), name: ' ', now }),
    ).toThrow(InvalidScreenName);
  });

  describe('setLayout', () => {
    it('replaces the layout and records ScreenLayoutChanged', () => {
      const screen = add();

      screen.setLayout([seat('a', 1, 0, 0), seat('A', 2, 0, 1)], now, false);

      expect(screen.seats.map((s) => s.label())).toEqual(['A1', 'A2']);
      expect(screen.seats.every((s) => s.screen_uuid === screen.uuid)).toBe(
        true,
      );
      const [event] = screen.getMessages();
      expect(event.getType()).toBe('ticket-booking.screen_layout_changed');
      expect(event.getBody()).toMatchObject({ seat_count: 2 });
    });

    it('keeps the uuid of a seat whose label stays', () => {
      const screen = add();
      screen.setLayout([seat('A', 1, 0, 0), seat('A', 2, 0, 1)], now, false);
      const [a1, a2] = screen.seats;

      // A1 moves and becomes premium, A2 goes, B1 is new.
      screen.setLayout(
        [seat('A', 1, 5, 5, SeatCategory.PREMIUM), seat('B', 1, 1, 0)],
        later,
        false,
      );

      expect(screen.seats[0].uuid).toBe(a1.uuid);
      expect(screen.seats[0].category).toBe(SeatCategory.PREMIUM);
      expect(screen.seats[1].uuid).not.toBe(a2.uuid);
    });

    it('rejects the same seat label twice', () => {
      expect(() =>
        add().setLayout([seat('A', 1, 0, 0), seat('a', 1, 0, 1)], now, false),
      ).toThrow(DuplicateSeatLabel);
    });

    it('rejects two seats on one grid position', () => {
      expect(() =>
        add().setLayout([seat('A', 1, 0, 0), seat('A', 2, 0, 0)], now, false),
      ).toThrow(SeatPositionTaken);
    });

    it('is locked while upcoming shows exist', () => {
      expect(() => add().setLayout([seat('A', 1, 0, 0)], now, true)).toThrow(
        ScreenLayoutLocked,
      );
    });
  });

  it('cannot be deleted once it had shows', () => {
    expect(() => add().assertDeletable(true)).toThrow(ScreenHasShows);
  });
});
