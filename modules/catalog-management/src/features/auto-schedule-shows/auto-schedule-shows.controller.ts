import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AutoScheduleShowsHandler } from './auto-schedule-shows.handler';
import { AutoScheduleShowsCommand } from './auto-schedule-shows.command';
import { AutoScheduleShowsValidator } from './auto-schedule-shows.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('shows')
export class AutoScheduleShowsController {
  constructor(private readonly handler: AutoScheduleShowsHandler) {}

  @Post('auto')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: AutoScheduleShowsValidator) {
    const command = new AutoScheduleShowsCommand(body);
    return this.handler.handle(command);
  }
}
