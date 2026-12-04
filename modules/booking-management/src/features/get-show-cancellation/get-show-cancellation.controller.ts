import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { GetShowCancellationHandler } from './get-show-cancellation.handler';
import { GetShowCancellationQuery } from './get-show-cancellation.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowCancellationTransformer } from '../../infrastructure/http/transformers/show-cancellation.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

/** Admin: GET /shows/:show_uuid/cancellation */
@Controller('shows')
export class GetShowCancellationController {
  constructor(
    private readonly handler: GetShowCancellationHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':show_uuid/cancellation')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Param('show_uuid', ParseUUIDPipe) show_uuid: string) {
    const query = new GetShowCancellationQuery(show_uuid);
    const progress = await this.handler.handle(query);

    return this.resourceManager.item(
      progress,
      new ShowCancellationTransformer(),
    );
  }
}
