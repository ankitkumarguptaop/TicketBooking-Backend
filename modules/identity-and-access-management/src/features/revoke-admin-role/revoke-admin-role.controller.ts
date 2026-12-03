import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { RevokeAdminRoleHandler } from './revoke-admin-role.handler';
import { RevokeAdminRoleCommand } from './revoke-admin-role.command';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('admins')
export class RevokeAdminRoleController {
  constructor(private readonly handler: RevokeAdminRoleHandler) {}

  @Delete(':user_uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  public async handle(
    @CurrentUser('user_uuid') revoked_by_uuid: string,
    @Param('user_uuid', ParseUUIDPipe) user_uuid: string,
  ): Promise<void> {
    const command = new RevokeAdminRoleCommand(user_uuid, revoked_by_uuid);
    await this.handler.handle(command);
  }
}
