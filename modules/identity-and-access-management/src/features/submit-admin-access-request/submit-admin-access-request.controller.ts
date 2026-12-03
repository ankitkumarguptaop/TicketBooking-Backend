import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { SubmitAdminAccessRequestHandler } from './submit-admin-access-request.handler';
import { SubmitAdminAccessRequestCommand } from './submit-admin-access-request.command';
import { SubmitAdminAccessRequestValidator } from './submit-admin-access-request.validator';
import { AdminAccessRequestPresenter } from '../../infrastructure/http/transformers/admin-access-request.presenter';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('admin-access-requests')
export class SubmitAdminAccessRequestController {
  constructor(
    private readonly handler: SubmitAdminAccessRequestHandler,
    private readonly presenter: AdminAccessRequestPresenter,
  ) {}

  @Post()
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Body() body: SubmitAdminAccessRequestValidator,
  ) {
    const command = new SubmitAdminAccessRequestCommand(user_uuid, body);
    const request = await this.handler.handle(command);

    return this.presenter.item(request);
  }
}
