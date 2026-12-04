import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { UpdateTheatreHandler } from './update-theatre.handler';
import { UpdateTheatreCommand } from './update-theatre.command';
import { UpdateTheatreValidator } from './update-theatre.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { TheatreTransformer } from '../../infrastructure/http/transformers/theatre.transformer';

@Controller('theatres')
export class UpdateTheatreController {
  constructor(
    private readonly handler: UpdateTheatreHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Patch(':theatre_uuid')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('theatre_uuid', ParseUUIDPipe) theatre_uuid: string,
    @Body() body: UpdateTheatreValidator,
  ) {
    const command = new UpdateTheatreCommand(theatre_uuid, body);
    const record = await this.handler.handle(command);

    return this.resourceManager.item(record, new TheatreTransformer());
  }
}
