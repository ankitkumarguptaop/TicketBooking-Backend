import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class AppHandler {
  constructor(private readonly em: EntityManager) {}

  handle(): { message: string } {
    return { message: 'This is Ticket Booking Service' };
  }

  async health(): Promise<{ status: string }> {
    await this.em.getConnection().execute('select 1');
    return { status: 'ok' };
  }
}
