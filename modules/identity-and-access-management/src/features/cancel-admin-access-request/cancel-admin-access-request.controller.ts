import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CancelAdminAccessRequestHandler } from './cancel-admin-access-request.handler';
import { CancelAdminAccessRequestCommand } from './cancel-admin-access-request.command';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('admin-access-requests')
export class CancelAdminAccessRequestController {
  constructor(private readonly handler: CancelAdminAccessRequestHandler) {}

  @Post(':request_uuid/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('request_uuid', ParseUUIDPipe) request_uuid: string,
  ): Promise<void> {
    const command = new CancelAdminAccessRequestCommand(
      request_uuid,
      user_uuid,
    );
    await this.handler.handle(command);
  }
}
