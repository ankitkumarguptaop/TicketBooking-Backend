import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AddTheatreHandler } from './add-theatre.handler';
import { AddTheatreCommand } from './add-theatre.command';
import { AddTheatreValidator } from './add-theatre.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { TheatreTransformer } from '../../infrastructure/http/transformers/theatre.transformer';

@Controller('theatres')
export class AddTheatreController {
  constructor(
    private readonly handler: AddTheatreHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: AddTheatreValidator) {
    const command = new AddTheatreCommand(body);
    const record = await this.handler.handle(command);

    return this.resourceManager.item(record, new TheatreTransformer());
  }
}
