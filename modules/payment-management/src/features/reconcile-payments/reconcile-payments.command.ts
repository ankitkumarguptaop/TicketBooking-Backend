import { Logger } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';
import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import { ReconcilePaymentsHandler } from './reconcile-payments.handler';

/** One pass, for a cron job (every 5-10 minutes): `npm run reconcile:payments`. */
@Command({
  name: 'reconcile:payments',
  description: 'Ask Stripe about payments and refunds that are still waiting',
})
export class ReconcilePayments extends CommandRunner {
  private readonly logger = new Logger(ReconcilePayments.name);

  constructor(
    private readonly orm: MikroORM,
    private readonly handler: ReconcilePaymentsHandler,
  ) {
    super();
  }

  @CreateRequestContext()
  async run(): Promise<void> {
    const report = await this.handler.handle(new Date());
    this.logger.log(
      `Done: ${report.payments_checked} payment(s) checked, ` +
        `${report.refunds_retried} refund(s) retried, ${report.failures} failure(s)`,
    );
  }
}
