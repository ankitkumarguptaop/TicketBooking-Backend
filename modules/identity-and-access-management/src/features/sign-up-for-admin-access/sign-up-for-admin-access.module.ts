import { Module } from '@nestjs/common';
import { SignUpForAdminAccessController } from './sign-up-for-admin-access.controller';
import { SignUpForAdminAccessHandler } from './sign-up-for-admin-access.handler';

// Add the repositories the handler needs (UserAccountRepository, outbox) when you write it.
@Module({
  controllers: [SignUpForAdminAccessController],
  providers: [SignUpForAdminAccessHandler],
})
export class SignUpForAdminAccessModule {}
