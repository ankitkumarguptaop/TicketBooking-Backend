import { Injectable } from '@nestjs/common';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { Screen } from 'modules/catalog-management/src/domain/screen/screen';
import { Seat } from 'modules/catalog-management/src/domain/screen/seat';

@Injectable()
export class ScreenRepository extends EntityRepository<Screen> {
  constructor(em: EntityManager) {
    super(em, Screen);
  }

  /** A new screen, or a screen whose name changed: the seats are untouched. */
  async save(screen: Screen): Promise<void> {
    await this.em.persist(screen).flush();
  }

  /**
   * The screen plus its complete new layout. Old seat rows are deleted
   * (and flushed) before the new ones go in: moving a seat onto a spot a
   * removed seat used would otherwise trip the unique (grid_row, grid_col)
   * constraint, which Postgres checks row by row. Kept seats keep their
   * uuid (Screen.setLayout), so references to them stay valid.
   */
  async saveWithLayout(screen: Screen): Promise<void> {
    const old = await this.em.find(Seat, { screen_uuid: screen.uuid });
    old.forEach((seat) => this.em.remove(seat));
    this.em.persist(screen);
    await this.em.flush();

    screen.seats.forEach((seat) => this.em.persist(seat));
    await this.em.flush();
  }

  /** Seats cascade in the database (seat_screen_uuid_foreign on delete cascade). */
  async delete(screen: Screen): Promise<void> {
    await this.em.remove(screen).flush();
  }

  async findByUuid(uuid: string): Promise<Screen | null> {
    const screen = await this.findOne({ uuid });
    if (!screen) return null;

    screen.seats = await this.em.find(
      Seat,
      { screen_uuid: uuid },
      { orderBy: { grid_row: 'asc', grid_col: 'asc' } },
    );
    return screen;
  }

  async existsByName(theatre_uuid: string, name: string): Promise<boolean> {
    return (await this.count({ theatre_uuid, name })) > 0;
  }
}
