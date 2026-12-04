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
import { AddScreenHandler } from './add-screen.handler';
import { AddScreenCommand } from './add-screen.command';
import { AddScreenValidator } from './add-screen.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ScreenLayoutTransformer } from '../../infrastructure/http/transformers/screen-layout.transformer';

@Controller('theatres')
export class AddScreenController {
  constructor(
    private readonly handler: AddScreenHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':theatre_uuid/screens')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('theatre_uuid', ParseUUIDPipe) theatre_uuid: string,
    @Body() body: AddScreenValidator,
  ) {
    const command = new AddScreenCommand(theatre_uuid, body);
    const record = await this.handler.handle(command);

    return this.resourceManager.item(record, new ScreenLayoutTransformer());
  }
}
