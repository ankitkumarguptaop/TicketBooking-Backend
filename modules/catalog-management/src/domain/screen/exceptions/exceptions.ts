export class ScreenNotFound extends Error {
  constructor() {
    super('Screen not found');
    this.name = 'ScreenNotFound';
  }
}

export class InvalidScreenName extends Error {
  constructor() {
    super('A screen needs a name');
    this.name = 'InvalidScreenName';
  }
}

export class ScreenNameTaken extends Error {
  constructor(name: string) {
    super(`This theatre already has a screen called "${name}"`);
    this.name = 'ScreenNameTaken';
  }
}

/** Seat labels (row + number) are unique within a screen. */
export class DuplicateSeatLabel extends Error {
  constructor(label: string) {
    super(`Seat ${label} appears more than once`);
    this.name = 'DuplicateSeatLabel';
  }
}

export class SeatPositionTaken extends Error {
  constructor(grid_row: number, grid_col: number) {
    super(`Two seats share grid position (${grid_row}, ${grid_col})`);
    this.name = 'SeatPositionTaken';
  }
}

/**
 * Upcoming shows were put on sale with this layout (booking holds a copy
 * of every seat): changing it now would sell seats that don't exist.
 */
export class ScreenLayoutLocked extends Error {
  constructor() {
    super(
      "The layout can't change while the screen has upcoming shows; cancel them first",
    );
    this.name = 'ScreenLayoutLocked';
  }
}

export class ScreenHasShows extends Error {
  constructor() {
    super("A screen that has shows can't be deleted");
    this.name = 'ScreenHasShows';
  }
}
