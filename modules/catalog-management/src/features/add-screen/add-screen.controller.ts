import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AddScreenHandler } from './add-screen.handler';
import { AddScreenCommand } from './add-screen.command';
import { AddScreenValidator } from './add-screen.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('theatres')
export class AddScreenController {
  constructor(private readonly handler: AddScreenHandler) {}

  @Post(':theatre_uuid/screens')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('theatre_uuid', ParseUUIDPipe) theatre_uuid: string,
    @Body() body: AddScreenValidator,
  ) {
    const command = new AddScreenCommand(theatre_uuid, body);
    return this.handler.handle(command);
  }
}
