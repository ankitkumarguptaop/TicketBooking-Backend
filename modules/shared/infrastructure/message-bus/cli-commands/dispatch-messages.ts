import { Command, CommandRunner, Option } from 'nest-commander';
import { OutboxMessageRelay } from '../outbox-message-relay.service';

interface BasicCommandOptions {
  limit: number;
  schema: string;
  appName?: string;
}

@Command({
  name: 'dispatch-messages',
  description: 'Dispatch messages from outbox based on schema',
})
export class DispatchMessages extends CommandRunner {
  constructor(private readonly outboxMessageRelay: OutboxMessageRelay) {
    super();
  }
  async run(_, options: BasicCommandOptions): Promise<void> {
    const { schema, limit } = options;
    const schemaMapper = {
      'identity-and-access-management':
        process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA,
      'catalog-management': process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
      'booking-management': process.env.DB_BOOKING_MANAGEMENT_SCHEMA,
      'payment-management': process.env.DB_PAYMENT_MANAGEMENT_SCHEMA,
    };

    if (!schemaMapper[schema]) {
      console.error(
        `ERROR: Invalid schema name. Please provide a valid schema name.`,
      );
      process.exit(1);
    }

    await this.outboxMessageRelay.dispatchMessages(schemaMapper[schema], limit);
    process.exit(0);
  }

  @Option({
    flags: '-l, --limit <limit>',
    description: 'Limit option',
    defaultValue: 10,
  })
  parseLimit(val: string): number {
    return Number(val);
  }

  @Option({
    flags: '-s, --schema <schema>',
    description: 'Target schema (bounded context)',
    required: true,
  })
  parseSchema(val: string): string {
    return val.trim();
  }
}
