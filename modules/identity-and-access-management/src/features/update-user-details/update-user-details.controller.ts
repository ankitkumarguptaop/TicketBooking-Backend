import { Body, Controller, Patch, UseGuards } from '@nestjs/common';
import { UpdateUserDetailsHandler } from './update-user-details.handler';
import { UpdateUserDetailsCommand } from './update-user-details.command';
import { UpdateUserDetailsValidator } from './update-user-details.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { UserAccountTransformer } from '../../infrastructure/http/transformers/user-account.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('users')
export class UpdateUserDetailsController {
  constructor(
    private readonly handler: UpdateUserDetailsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Patch('me')
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Body() body: UpdateUserDetailsValidator,
  ) {
    const command = new UpdateUserDetailsCommand(user_uuid, body);
    const userAccount = await this.handler.handle(command);

    return this.resourceManager.item(userAccount, new UserAccountTransformer());
  }
}
