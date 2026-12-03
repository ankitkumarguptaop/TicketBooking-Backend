import { Logger } from '@nestjs/common';
import { Command, CommandRunner, Option } from 'nest-commander';
import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Sessions that ended more than --retention-days ago are deleted (cron: daily). */
@Command({
  name: 'purge:expired-sessions',
  description: 'Delete auth sessions that ended long ago',
})
export class PurgeExpiredSessions extends CommandRunner {
  private readonly logger = new Logger(PurgeExpiredSessions.name);

  constructor(
    private readonly orm: MikroORM,
    private readonly authSessionRepository: AuthSessionRepository,
  ) {
    super();
  }

  @CreateRequestContext()
  async run(_: string[], options: { retentionDays: number }): Promise<void> {
    const cutoff = new Date(Date.now() - options.retentionDays * DAY_MS);
    const deleted = await this.authSessionRepository.deleteDeadBefore(cutoff);
    this.logger.log(
      `Deleted ${deleted} sessions that ended before ${cutoff.toISOString()}`,
    );
  }

  @Option({
    flags: '-r, --retention-days <days>',
    description: 'Keep ended sessions this many days (audit trail)',
    defaultValue: 30,
  })
  parseRetentionDays(value: string): number {
    return Number(value);
  }
}
