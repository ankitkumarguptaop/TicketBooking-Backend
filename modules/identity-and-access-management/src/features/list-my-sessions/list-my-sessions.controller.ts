import { Controller, Get, UseGuards } from '@nestjs/common';
import { ListMySessionsHandler } from './list-my-sessions.handler';
import { ListMySessionsQuery } from './list-my-sessions.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AuthSessionTransformer } from '../../infrastructure/http/transformers/auth-session.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import type { AuthenticatedUser } from 'modules/shared/domain/authentication/authenticated-user.interface';

@Controller('auth')
export class ListMySessionsController {
  constructor(
    private readonly handler: ListMySessionsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get('sessions')
  @UseGuards(AuthenticationGuard)
  public async handle(@CurrentUser() user: AuthenticatedUser) {
    const query = new ListMySessionsQuery(user.user_uuid);
    const sessions = await this.handler.handle(query);

    return this.resourceManager.collection(
      sessions,
      new AuthSessionTransformer(user.session_uuid),
    );
  }
}
