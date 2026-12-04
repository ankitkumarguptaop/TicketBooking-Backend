import { ShowScheduler } from 'modules/catalog-management/src/domain/show/show-scheduler';
import {
  InvalidScheduleRange,
  ShowOverlaps,
} from 'modules/catalog-management/src/domain/show/exceptions/exceptions';

const at = (time: string) => new Date(`2026-12-07T${time}:00Z`);
const slot = (from: string, to: string) => ({
  starts_at: at(from),
  blocked_until: at(to),
});

describe('ShowScheduler', () => {
  it('adds the runtime and the cleaning gap', () => {
    const { ends_at, blocked_until } = ShowScheduler.slotFor(at('18:30'), 142);

    expect(ends_at).toEqual(at('20:52'));
    expect(blocked_until).toEqual(at('21:12'));
  });

  it.each([
    ['inside', slot('19:00', '20:00'), true],
    ['overlapping the start', slot('17:00', '18:31'), true],
    ['overlapping the end', slot('21:11', '23:00'), true],
    ['ending exactly at the start', slot('16:00', '18:30'), false],
    ['starting exactly at the end', slot('21:12', '23:00'), false],
    ['far away', slot('10:00', '12:00'), false],
  ])('a slot %s', (_name, other, overlaps) => {
    const candidate = slot('18:30', '21:12');

    expect(ShowScheduler.overlaps(candidate, other)).toBe(overlaps);
    if (overlaps) {
      expect(() => ShowScheduler.assertFree(candidate, [other])).toThrow(
        ShowOverlaps,
      );
    } else {
      expect(() => ShowScheduler.assertFree(candidate, [other])).not.toThrow();
    }
  });

  describe('plan (auto-scheduling)', () => {
    // 2026-12-07 in IST (UTC+05:30).
    const ist = (time: string) => new Date(`2026-12-07T${time}:00+05:30`);
    const now = new Date('2026-12-04T10:00:00Z');
    const base = {
      from_date: '2026-12-07',
      to_date: '2026-12-07',
      first_show_time: '10:00',
      last_show_time: '22:00',
      runtime_minutes: 142,
      shows_on_screen: [],
      now,
    };

    it('packs shows back to back (runtime + cleaning, rounded up to 5 min)', () => {
      // 142 + 20 = 162 min -> 12:42 -> 12:45, then 15:27 -> 15:30, ...
      expect(ShowScheduler.plan(base)).toEqual([
        ist('10:00'),
        ist('12:45'),
        ist('15:30'),
        ist('18:15'),
        ist('21:00'),
      ]);
    });

    it('flows around a show already on the screen', () => {
      const starts = ShowScheduler.plan({
        ...base,
        last_show_time: '16:00',
        shows_on_screen: [
          { starts_at: ist('12:00'), blocked_until: ist('14:00') },
        ],
      });

      // 10:00 would run into 12:00, so the first show waits for 14:00.
      expect(starts).toEqual([ist('14:00')]);
    });

    it('plans every day of the range', () => {
      const starts = ShowScheduler.plan({
        ...base,
        to_date: '2026-12-08',
        last_show_time: '10:00',
      });

      expect(starts).toEqual([
        ist('10:00'),
        new Date('2026-12-08T10:00:00+05:30'),
      ]);
    });

    it('never plans in the past', () => {
      const starts = ShowScheduler.plan({ ...base, now: ist('13:00') });

      expect(starts[0].getTime()).toBeGreaterThan(ist('13:00').getTime());
    });

    it.each([
      [{ from_date: '2026-12-08', to_date: '2026-12-07' }],
      [{ to_date: '2027-01-30' }],
      [{ first_show_time: '23:00', last_show_time: '09:00' }],
    ])('rejects a bad range %o', (changes) => {
      expect(() => ShowScheduler.plan({ ...base, ...changes })).toThrow(
        InvalidScheduleRange,
      );
    });
  });
});
