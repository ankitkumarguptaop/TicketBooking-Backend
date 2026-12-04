import { SeatCategory } from '../../screen/enums/seat-category.enum';

export class ShowNotFound extends Error {
  constructor() {
    super('Show not found');
    this.name = 'ShowNotFound';
  }
}

export class ScreenHasNoSeats extends Error {
  constructor() {
    super('This screen has no seat layout yet');
    this.name = 'ScreenHasNoSeats';
  }
}

export class ShowStartsInPast extends Error {
  constructor() {
    super('A show can only be scheduled in the future');
    this.name = 'ShowStartsInPast';
  }
}

/** Every seat on sale needs a price: a seat without one could never be sold. */
export class MissingSeatCategoryPrice extends Error {
  constructor(categories: SeatCategory[]) {
    super(`No price given for seat categories: ${categories.join(', ')}`);
    this.name = 'MissingSeatCategoryPrice';
  }
}

export class DuplicateSeatCategoryPrice extends Error {
  constructor(category: SeatCategory) {
    super(`The ${category} price is given more than once`);
    this.name = 'DuplicateSeatCategoryPrice';
  }
}

/** Shows on one screen never overlap, cleaning gap included. */
export class ShowOverlaps extends Error {
  constructor() {
    super(
      'This screen already has a show in that time (cleaning gap included)',
    );
    this.name = 'ShowOverlaps';
  }
}

export class ShowAlreadyCancelled extends Error {
  constructor() {
    super('This show is already cancelled');
    this.name = 'ShowAlreadyCancelled';
  }
}

/** A show that has started is an incident, not a cancellation. */
export class ShowNotCancellable extends Error {
  constructor() {
    super('This show has already started and can no longer be cancelled');
    this.name = 'ShowNotCancellable';
  }
}

/** Auto-scheduling: a sensible date range and daily window. */
export class InvalidScheduleRange extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = 'InvalidScheduleRange';
  }
}
