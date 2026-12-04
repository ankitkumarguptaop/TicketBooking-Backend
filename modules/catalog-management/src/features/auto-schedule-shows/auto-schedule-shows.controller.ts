import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AutoScheduleShowsHandler } from './auto-schedule-shows.handler';
import { AutoScheduleShowsCommand } from './auto-schedule-shows.command';
import { AutoScheduleShowsValidator } from './auto-schedule-shows.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowTransformer } from '../../infrastructure/http/transformers/show.transformer';

@Controller('shows')
export class AutoScheduleShowsController {
  constructor(
    private readonly handler: AutoScheduleShowsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post('auto')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: AutoScheduleShowsValidator) {
    const command = new AutoScheduleShowsCommand(body);
    const result = await this.handler.handle(command);

    return {
      total: result.scheduled.length,
      shows: await this.resourceManager.collection(
        result.scheduled,
        new ShowTransformer(),
      ),
      skipped: result.skipped,
    };
  }
}
