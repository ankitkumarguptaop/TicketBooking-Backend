import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';
import {
  InvalidMovieTitle,
  MovieHasShows,
  MovieNotSchedulable,
  MovieRuntimeLocked,
} from 'modules/catalog-management/src/domain/movie/exceptions/exceptions';
import { MovieMother } from './movie.mother';

const now = new Date('2026-12-04T10:00:00Z');
const later = new Date('2026-12-05T10:00:00Z');

describe('Movie', () => {
  describe('add', () => {
    it('cleans the details and records MovieAdded', () => {
      const movie = new MovieMother(now)
        .with({ title: '  Sholay  ', genres: ['Action', ' action', 'Drama'] })
        .get();

      expect(movie.uuid).toBeDefined();
      expect(movie.title).toBe('Sholay');
      expect(movie.genres).toEqual(['action', 'drama']);
      expect(movie.getMessages().map((m) => m.getType())).toEqual([
        'ticket-booking.movie_added',
      ]);
    });

    it('needs a title', () => {
      expect(() => new MovieMother(now).with({ title: '   ' }).get()).toThrow(
        InvalidMovieTitle,
      );
    });

    it('may be added before it is ready to schedule', () => {
      const movie = new MovieMother(now)
        .with({ runtime_minutes: null, certificate: null })
        .get();

      expect(() => movie.assertSchedulable()).toThrow(
        'missing runtime, certificate',
      );
      expect(() => movie.assertSchedulable()).toThrow(MovieNotSchedulable);
    });
  });

  describe('update', () => {
    it('changes only the fields given', () => {
      const movie = new MovieMother(now).get();
      const title = movie.title;

      movie.update({ certificate: MovieCertificate.A }, later, false);

      expect(movie.certificate).toBe(MovieCertificate.A);
      expect(movie.title).toBe(title);
      expect(movie.updated_at).toEqual(later);
    });

    it('locks the runtime while upcoming shows exist', () => {
      const movie = new MovieMother(now).get();

      expect(() => movie.update({ runtime_minutes: 150 }, later, true)).toThrow(
        MovieRuntimeLocked,
      );
    });

    it('allows other changes (or the same runtime) with upcoming shows', () => {
      const movie = new MovieMother(now).get();

      expect(() =>
        movie.update(
          { title: 'New title', runtime_minutes: movie.runtime_minutes! },
          later,
          true,
        ),
      ).not.toThrow();
      expect(movie.title).toBe('New title');
    });
  });

  it('cannot be deleted once it had shows', () => {
    const movie = new MovieMother(now).get();

    expect(() => movie.assertDeletable(true)).toThrow(MovieHasShows);
    expect(() => movie.assertDeletable(false)).not.toThrow();
  });
});
