import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { SetScreenLayoutHandler } from './set-screen-layout.handler';
import { SetScreenLayoutCommand } from './set-screen-layout.command';
import { SetScreenLayoutValidator } from './set-screen-layout.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('screens')
export class SetScreenLayoutController {
  constructor(private readonly handler: SetScreenLayoutHandler) {}

  @Put(':screen_uuid/layout')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('screen_uuid', ParseUUIDPipe) screen_uuid: string,
    @Body() body: SetScreenLayoutValidator,
  ) {
    const command = new SetScreenLayoutCommand(screen_uuid, body);
    return this.handler.handle(command);
  }
}
