import { Inject, Injectable } from '@nestjs/common';
import { GetSeatMapQuery } from './get-seat-map.query';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { ShowNotBookable } from '../../domain/booking/exceptions/exceptions';
import {
  SHOW_CATALOG,
  type ShowCatalog,
} from 'modules/shared/infrastructure/show-catalog/show-catalog.port';

/**
 * Initial load of the live seat map. The first read of a show copies its
 * seats in from the catalog (stand-in for consuming ShowScheduled); live
 * updates then come over Socket.IO ("seats-changed" in room show:<uuid>).
 * A held seat whose hold just ran out stays held here until the expiry
 * sweep frees it.
 */
@Injectable()
export class GetSeatMapHandler {
  constructor(
    @Inject(SHOW_CATALOG) private readonly showCatalog: ShowCatalog,
    private readonly showSeatRepository: ShowSeatRepository,
  ) {}

  async handle(query: GetSeatMapQuery) {
    const seats = await this.showSeatRepository.findByShow(query.show_uuid);
    if (seats.length) return seats;

    const show = await this.showCatalog.findShowForBooking(query.show_uuid);
    if (!show) throw new ShowNotBookable();

    await this.showSeatRepository.ensureForShow(show.show_uuid, show.seats);
    return this.showSeatRepository.findByShow(query.show_uuid);
  }
}
