import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ScheduleShowHandler } from './schedule-show.handler';
import { ScheduleShowCommand } from './schedule-show.command';
import { ScheduleShowValidator } from './schedule-show.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowTransformer } from '../../infrastructure/http/transformers/show.transformer';

@Controller('shows')
export class ScheduleShowController {
  constructor(
    private readonly handler: ScheduleShowHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: ScheduleShowValidator) {
    const command = new ScheduleShowCommand(body);
    const record = await this.handler.handle(command);

    return this.resourceManager.item(record, new ShowTransformer());
  }
}
