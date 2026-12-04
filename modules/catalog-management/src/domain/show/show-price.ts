import { SeatCategory } from '../screen/enums/seat-category.enum';

/** The price of one seat category for one show. Part of the Show aggregate. */
export class ShowPrice {
  id: number;
  show_uuid: string;
  seat_category: SeatCategory;
  amount_minor: number;
  currency: string;

  static of(
    show_uuid: string,
    seat_category: SeatCategory,
    amount_minor: number,
    currency: string,
  ): ShowPrice {
    const price = new ShowPrice();
    price.show_uuid = show_uuid;
    price.seat_category = seat_category;
    price.amount_minor = amount_minor;
    price.currency = currency;
    return price;
  }
}
