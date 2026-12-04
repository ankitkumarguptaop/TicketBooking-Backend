import { Module } from '@nestjs/common';
import { IdentityAndAccessManagementMessageDestinationModule } from './infrastructure/message-bus/identity-and-access-management.message-destination.module';
import { RegisterUserAccountModule } from './features/register-user-account/register-user-account.module';
import { LoginUserAccountModule } from './features/login-user-account/login-user-account.module';
import { RefreshSessionModule } from './features/refresh-session/refresh-session.module';
import { LogoutModule } from './features/logout/logout.module';
import { LogoutAllSessionsModule } from './features/logout-all-sessions/logout-all-sessions.module';
import { ListMySessionsModule } from './features/list-my-sessions/list-my-sessions.module';
import { RevokeSessionModule } from './features/revoke-session/revoke-session.module';
import { StreamSessionEventsModule } from './features/stream-session-events/stream-session-events.module';
import { SendVerificationCodeModule } from './features/send-verification-code/send-verification-code.module';
import { ConfirmVerificationCodeModule } from './features/confirm-verification-code/confirm-verification-code.module';
import { GetVerificationStatusModule } from './features/get-verification-status/get-verification-status.module';
import { GetUserProfileModule } from './features/get-user-profile/get-user-profile.module';
import { UpdateUserDetailsModule } from './features/update-user-details/update-user-details.module';
import { RequestPasswordResetModule } from './features/request-password-reset/request-password-reset.module';
import { ResetPasswordModule } from './features/reset-password/reset-password.module';
import { SubmitAdminAccessRequestModule } from './features/submit-admin-access-request/submit-admin-access-request.module';
import { SignUpForAdminAccessModule } from './features/sign-up-for-admin-access/sign-up-for-admin-access.module';
import { CancelAdminAccessRequestModule } from './features/cancel-admin-access-request/cancel-admin-access-request.module';
import { ApproveAdminAccessRequestModule } from './features/approve-admin-access-request/approve-admin-access-request.module';
import { RejectAdminAccessRequestModule } from './features/reject-admin-access-request/reject-admin-access-request.module';
import { ListAdminAccessRequestsModule } from './features/list-admin-access-requests/list-admin-access-requests.module';
import { ListAdminsModule } from './features/list-admins/list-admins.module';
import { RevokeAdminRoleModule } from './features/revoke-admin-role/revoke-admin-role.module';

@Module({
  imports: [
    IdentityAndAccessManagementMessageDestinationModule,
    RegisterUserAccountModule,
    LoginUserAccountModule,
    RefreshSessionModule,
    LogoutModule,
    LogoutAllSessionsModule,
    ListMySessionsModule,
    RevokeSessionModule,
    StreamSessionEventsModule,
    SendVerificationCodeModule,
    ConfirmVerificationCodeModule,
    GetVerificationStatusModule,
    GetUserProfileModule,
    UpdateUserDetailsModule,
    RequestPasswordResetModule,
    ResetPasswordModule,
    SubmitAdminAccessRequestModule,
    SignUpForAdminAccessModule,
    CancelAdminAccessRequestModule,
    ApproveAdminAccessRequestModule,
    RejectAdminAccessRequestModule,
    ListAdminAccessRequestsModule,
    ListAdminsModule,
    RevokeAdminRoleModule,
  ],
})
export class IdentityAndAccessManagementModule {}
