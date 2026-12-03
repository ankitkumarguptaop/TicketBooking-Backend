import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApproveAdminAccessRequestHandler } from './approve-admin-access-request.handler';
import { ApproveAdminAccessRequestCommand } from './approve-admin-access-request.command';
import { ApproveAdminAccessRequestValidator } from './approve-admin-access-request.validator';
import { AdminAccessRequestPresenter } from '../../infrastructure/http/transformers/admin-access-request.presenter';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('admin-access-requests')
export class ApproveAdminAccessRequestController {
  constructor(
    private readonly handler: ApproveAdminAccessRequestHandler,
    private readonly presenter: AdminAccessRequestPresenter,
  ) {}

  @Post(':request_uuid/approve')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  public async handle(
    @CurrentUser('user_uuid') super_admin_uuid: string,
    @Param('request_uuid', ParseUUIDPipe) request_uuid: string,
    @Body() body: ApproveAdminAccessRequestValidator,
  ) {
    const command = new ApproveAdminAccessRequestCommand(
      request_uuid,
      super_admin_uuid,
      body,
    );
    const request = await this.handler.handle(command);

    return this.presenter.item(request);
  }
}
