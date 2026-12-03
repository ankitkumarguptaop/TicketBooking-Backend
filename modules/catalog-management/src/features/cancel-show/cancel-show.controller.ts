import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CancelShowHandler } from './cancel-show.handler';
import { CancelShowCommand } from './cancel-show.command';
import { CancelShowValidator } from './cancel-show.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('shows')
export class CancelShowController {
  constructor(private readonly handler: CancelShowHandler) {}

  @Post(':show_uuid/cancel')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('show_uuid', ParseUUIDPipe) show_uuid: string,
    @Body() body: CancelShowValidator,
  ) {
    const command = new CancelShowCommand(show_uuid, body);
    return this.handler.handle(command);
  }
}
