# catalog-management domain

Four aggregates, each referenced by uuid only:

- `movie/movie.ts`: `Movie.add`, `update` (runtime locked while upcoming
  shows exist), `assertDeletable`, `assertSchedulable` (runtime, language,
  certificate). Event: `MovieAdded`.
- `theatre/theatre.ts`: `Theatre.add`, `update`.
- `screen/screen.ts` + `screen/seat.ts`: `Screen.add`, `setLayout` (complete
  replacement; unique labels and grid positions; locked while upcoming shows
  exist; a seat keeping its label keeps its uuid), `assertDeletable`.
  Event: `ScreenLayoutChanged`.
- `show/show.ts` + `show/show-price.ts`: `Show.schedule`, `cancel`.
  Events: `ShowScheduled` (seat + price snapshot for booking),
  `ShowCancelled` (starts the saga, ADR 011).
- `show/show-scheduler.ts`: slot = runtime + 20 min cleaning; no-overlap
  check; `plan()` lays out auto-scheduled shows (REQUIREMENTS F6).

Children stored in their own tables by uuid (`show_price`, `seat`) are not
ORM relations: the aggregate holds them in a plain array and its repository
loads and saves them.
