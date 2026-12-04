import { faker } from '@faker-js/faker';
import { Show } from 'modules/catalog-management/src/domain/show/show';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';
import {
  LayoutSeat,
  PriceInput,
  ScheduleShowInterface,
  ScreenSlot,
} from 'modules/catalog-management/src/domain/show/interfaces/show';

const HOUR = 60 * 60 * 1000;

export class ShowMother {
  private starts_in_ms = 72 * HOUR;
  private runtime_minutes: number | null = 150;
  private language: string | null = 'hi';
  private certificate: string | null = 'ua_13';
  private layout: LayoutSeat[] = ShowMother.layout();
  private prices: PriceInput[] = [
    { category: SeatCategory.REGULAR, amount_minor: 20000 },
    { category: SeatCategory.PREMIUM, amount_minor: 32000 },
  ];
  private shows_on_screen: ScreenSlot[] = [];

  constructor(private readonly now: Date) {}

  static layout(): LayoutSeat[] {
    return [
      ...['A', 'B'].flatMap((row, grid_row) =>
        [1, 2, 3].map((number) => ({
          seat_uuid: faker.string.uuid(),
          row,
          number,
          category: SeatCategory.REGULAR,
          grid_row,
          grid_col: number - 1,
        })),
      ),
      {
        seat_uuid: faker.string.uuid(),
        row: 'P',
        number: 1,
        category: SeatCategory.PREMIUM,
        grid_row: 2,
        grid_col: 0,
      },
    ];
  }

  public startsIn(ms: number) {
    this.starts_in_ms = ms;
    return this;
  }

  public withRuntime(minutes: number | null) {
    this.runtime_minutes = minutes;
    return this;
  }

  public withoutLanguageAndCertificate() {
    this.language = null;
    this.certificate = null;
    return this;
  }

  public withLayout(seats: LayoutSeat[]) {
    this.layout = seats;
    return this;
  }

  public withPrices(prices: PriceInput[]) {
    this.prices = prices;
    return this;
  }

  public withShowsOnScreen(slots: ScreenSlot[]) {
    this.shows_on_screen = slots;
    return this;
  }

  public startsAt(): Date {
    return new Date(this.now.getTime() + this.starts_in_ms);
  }

  public params(): ScheduleShowInterface {
    return {
      movie: {
        uuid: faker.string.uuid(),
        runtime_minutes: this.runtime_minutes,
        language: this.language,
        certificate: this.certificate,
      },
      screen: { uuid: faker.string.uuid(), seats: this.layout },
      starts_at: this.startsAt(),
      prices: this.prices,
      currency: 'INR',
      shows_on_screen: this.shows_on_screen,
      now: this.now,
    };
  }

  public get(): Show {
    return Show.schedule(this.params());
  }
}
