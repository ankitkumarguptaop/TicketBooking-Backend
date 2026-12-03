import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { DeleteScreenHandler } from './delete-screen.handler';
import { DeleteScreenCommand } from './delete-screen.command';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('screens')
export class DeleteScreenController {
  constructor(private readonly handler: DeleteScreenHandler) {}

  @Delete(':screen_uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('screen_uuid', ParseUUIDPipe) screen_uuid: string,
  ) {
    const command = new DeleteScreenCommand(screen_uuid);
    return this.handler.handle(command);
  }
}
