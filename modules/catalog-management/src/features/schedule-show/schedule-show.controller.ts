import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ScheduleShowHandler } from './schedule-show.handler';
import { ScheduleShowCommand } from './schedule-show.command';
import { ScheduleShowValidator } from './schedule-show.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('shows')
export class ScheduleShowController {
  constructor(private readonly handler: ScheduleShowHandler) {}

  @Post()
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: ScheduleShowValidator) {
    const command = new ScheduleShowCommand(body);
    return this.handler.handle(command);
  }
}
