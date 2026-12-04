export class MovieNotFound extends Error {
  constructor() {
    super('Movie not found');
    this.name = 'MovieNotFound';
  }
}

export class InvalidMovieTitle extends Error {
  constructor() {
    super('A movie needs a title');
    this.name = 'InvalidMovieTitle';
  }
}

/** REQUIREMENTS F2: runtime, language and certificate before scheduling. */
export class MovieNotSchedulable extends Error {
  constructor(missing: string[]) {
    super(`This movie can't be scheduled yet: missing ${missing.join(', ')}`);
    this.name = 'MovieNotSchedulable';
  }
}

/** Upcoming shows were timed (and their screens blocked) with the old runtime. */
export class MovieRuntimeLocked extends Error {
  constructor() {
    super(
      "The runtime can't change while the movie has upcoming shows; cancel them first",
    );
    this.name = 'MovieRuntimeLocked';
  }
}

/** Booking history points at the movie: it is never hard-deleted once shown. */
export class MovieHasShows extends Error {
  constructor() {
    super("A movie that has shows can't be deleted");
    this.name = 'MovieHasShows';
  }
}
