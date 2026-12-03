import { Module } from '@nestjs/common';
import { SeedSuperAdmin } from './seed-super-admin.command';
import { SeedSuperAdminHandler } from './seed-super-admin.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Argon2PasswordHasher } from '../../infrastructure/security/argon2-password-hasher';
import { PASSWORD_HASHER } from '../../domain/security/interfaces/password-hasher.interface';
import { IdentityAndAccessManagementMessageDestinationModule } from '../../infrastructure/message-bus/identity-and-access-management.message-destination.module';
import { CliRuntimeModule } from 'modules/shared/infrastructure/cli-commands/cli-runtime.module';

@Module({
  imports: [
    CliRuntimeModule,
    IdentityAndAccessManagementMessageDestinationModule,
  ],
  providers: [
    SeedSuperAdmin,
    SeedSuperAdminHandler,
    UserAccountRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
    { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
  ],
})
export class SeedSuperAdminModule {}
