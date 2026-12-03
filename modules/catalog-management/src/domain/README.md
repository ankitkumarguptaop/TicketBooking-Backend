# catalog-management domain

Only the enums live here so far. The developer writes the rest:

- `movie/movie.ts`: Movie aggregate (`Movie.add(...)`, `update(...)`)
- `theatre/theatre.ts`: Theatre aggregate
- `screen/screen.ts`: Screen + seat layout (`setLayout(seats)`)
- `show/show.ts`: Show (`Show.schedule(...)`, `cancel(reason, now)`)
- `show/show-scheduler.ts`: no-overlap check incl. cleaning gap
- `*/exceptions/exceptions.ts`, `*/events/*.event.ts`

Then add `infrastructure/database/entities/*.entity.ts` (EntitySchema per
aggregate, enums through the `database/types` classes), repositories, and
replace the `NotImplementedException` in each write handler. The tables
already exist (see `infrastructure/database/migrations`).
