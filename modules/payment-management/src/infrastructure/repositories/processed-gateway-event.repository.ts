import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';

/**
 * Webhook inbox. markProcessed() runs inside the transaction that applies
 * the event: if that transaction rolls back, the event is not marked, and
 * Stripe's redelivery is applied normally.
 */
@Injectable()
export class ProcessedGatewayEventRepository {
  constructor(private readonly em: EntityManager) {}

  /** true the first time an event id is seen, false for a redelivery. */
  async markProcessed(
    gateway: string,
    event_id: string,
    event_type: string,
  ): Promise<boolean> {
    const schema = process.env.DB_PAYMENT_MANAGEMENT_SCHEMA ?? 'public';
    const rows = await this.em.getConnection().execute<Array<{ id: number }>>(
      `insert into "${schema}"."processed_gateway_event" ("gateway", "event_id", "event_type")
       values (?, ?, ?)
       on conflict ("gateway", "event_id") do nothing
       returning "id"`,
      [gateway, event_id, event_type],
      'all',
      this.em.getTransactionContext(),
    );
    return rows.length > 0;
  }
}
