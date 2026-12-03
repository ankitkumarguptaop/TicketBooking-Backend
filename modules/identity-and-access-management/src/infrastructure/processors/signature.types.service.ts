import { Injectable } from '@nestjs/common';
import { SignatureTypes } from 'modules/shared/infrastructure/message-bus/rabbitmq/signature-types';
import { GrantAdminRoleProcessorModule } from './grant-admin-role/grant-admin-role.module';
import { GrantAdminRoleProcessor } from './grant-admin-role/grant-admin-role.processor';
import { EndUserSessionsProcessorModule } from './end-user-sessions/end-user-sessions.module';
import { EndUserSessionsProcessor } from './end-user-sessions/end-user-sessions.processor';
import { NotifySessionRevokedProcessorModule } from './notify-session-revoked/notify-session-revoked.module';
import { NotifySessionRevokedProcessor } from './notify-session-revoked/notify-session-revoked.processor';

@Injectable()
export class IdentityAndAccessManagementSignatureTypesService extends SignatureTypes {
  public signatureTypes: Record<string, any[]> = {
    'ticket-booking.admin_access_approved': [
      this.lazyLoader.handle(
        GrantAdminRoleProcessorModule,
        GrantAdminRoleProcessor,
      ),
    ],
    'ticket-booking.admin_role_revoked': [
      this.lazyLoader.handle(
        EndUserSessionsProcessorModule,
        EndUserSessionsProcessor,
      ),
    ],
    'ticket-booking.session_revoked': [
      this.lazyLoader.handle(
        NotifySessionRevokedProcessorModule,
        NotifySessionRevokedProcessor,
      ),
    ],
  };
}
