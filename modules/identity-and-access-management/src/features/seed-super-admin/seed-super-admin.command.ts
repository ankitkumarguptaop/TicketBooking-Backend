import { Logger } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';
import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import {
  SeedSuperAdminCommand,
  SeedSuperAdminHandler,
} from './seed-super-admin.handler';

const MIN_PASSWORD_LENGTH = 12;

function env(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`Missing env var ${key}`);
  return value;
}

@Command({
  name: 'seed:super-admin',
  description: 'Create the single super admin from SUPER_ADMIN_* env vars',
})
export class SeedSuperAdmin extends CommandRunner {
  private readonly logger = new Logger(SeedSuperAdmin.name);

  constructor(
    private readonly orm: MikroORM,
    private readonly handler: SeedSuperAdminHandler,
  ) {
    super();
  }

  /** A CLI has no HTTP request: give the handler its own EntityManager context. */
  @CreateRequestContext()
  async run(): Promise<void> {
    try {
      const password = env('SUPER_ADMIN_PASSWORD');
      if (password.length < MIN_PASSWORD_LENGTH || password.length > 72) {
        throw new Error(
          `SUPER_ADMIN_PASSWORD must be ${MIN_PASSWORD_LENGTH}-72 characters`,
        );
      }

      const result = await this.handler.handle(
        new SeedSuperAdminCommand(
          env('SUPER_ADMIN_EMAIL'),
          password,
          env('SUPER_ADMIN_FULL_NAME'),
          env('SUPER_ADMIN_PHONE'),
        ),
      );

      this.logger.log(
        result.outcome === 'created'
          ? `Super admin created (uuid ${result.user_uuid})`
          : 'A super admin already exists; nothing changed',
      );
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    }
  }
}
