import { Injectable } from '@nestjs/common';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { Show } from 'modules/catalog-management/src/domain/show/show';
import { ShowPrice } from 'modules/catalog-management/src/domain/show/show-price';
import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';
import { ScreenSlot } from 'modules/catalog-management/src/domain/show/interfaces/show';

@Injectable()
export class ShowRepository extends EntityRepository<Show> {
  constructor(em: EntityManager) {
    super(em, Show);
  }

  /**
   * The show and, when it is new, its prices. Two flushes in the caller's
   * transaction: show_price references show by uuid (no ORM relation), so
   * MikroORM doesn't know the order and could insert a price before its
   * show, tripping show_price_show_uuid_foreign.
   */
  async save(show: Show): Promise<void> {
    await this.em.persist(show).flush();

    const new_prices = show.prices.filter((price) => !price.id);
    if (!new_prices.length) return;
    new_prices.forEach((price) => this.em.persist(price));
    await this.em.flush();
  }

  async findByUuid(uuid: string): Promise<Show | null> {
    const show = await this.findOne({ uuid });
    if (!show) return null;

    show.prices = await this.em.find(ShowPrice, { show_uuid: uuid });
    return show;
  }

  /**
   * Scheduled shows on the screen whose slot touches [from, to).
   * ShowScheduler decides about overlap; the EXCLUDE constraint is the backstop.
   */
  async findSlotsOnScreen(
    screen_uuid: string,
    from: Date,
    to: Date,
  ): Promise<ScreenSlot[]> {
    const shows = await this.find(
      {
        screen_uuid,
        status: ShowStatus.SCHEDULED,
        starts_at: { $lt: to },
        blocked_until: { $gt: from },
      },
      { fields: ['starts_at', 'blocked_until'] },
    );
    return shows.map((show) => ({
      starts_at: show.starts_at,
      blocked_until: show.blocked_until,
    }));
  }

  /** Scheduled shows that haven't started: they snapshot the movie / screen. */
  async hasUpcoming(
    where: { movie_uuid: string } | { screen_uuid: string },
    now: Date,
  ): Promise<boolean> {
    const count = await this.count({
      ...where,
      status: ShowStatus.SCHEDULED,
      starts_at: { $gt: now },
    });
    return count > 0;
  }

  /** Any show at all, past or cancelled: booking history points at it. */
  async hasAny(
    where: { movie_uuid: string } | { screen_uuid: string },
  ): Promise<boolean> {
    return (await this.count(where)) > 0;
  }
}
