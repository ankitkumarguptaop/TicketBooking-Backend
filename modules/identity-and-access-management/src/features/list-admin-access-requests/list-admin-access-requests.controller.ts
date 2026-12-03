import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ListAdminAccessRequestsHandler } from './list-admin-access-requests.handler';
import { ListAdminAccessRequestsQuery } from './list-admin-access-requests.query';
import { ListAdminAccessRequestsQueryParams } from './list-admin-access-requests.validator';
import { AdminAccessRequestPresenter } from '../../infrastructure/http/transformers/admin-access-request.presenter';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('admin-access-requests')
export class ListAdminAccessRequestsController {
  constructor(
    private readonly handler: ListAdminAccessRequestsHandler,
    private readonly presenter: AdminAccessRequestPresenter,
  ) {}

  @Get('mine')
  @UseGuards(AuthenticationGuard)
  public async mine(@CurrentUser('user_uuid') user_uuid: string) {
    const query = new ListAdminAccessRequestsQuery(undefined, user_uuid);
    const requests = await this.handler.handle(query);

    return this.presenter.collection(requests);
  }

  @Get()
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  public async handle(@Query() params: ListAdminAccessRequestsQueryParams) {
    const query = new ListAdminAccessRequestsQuery(params.status);
    const requests = await this.handler.handle(query);

    return this.presenter.collection(requests);
  }
}
