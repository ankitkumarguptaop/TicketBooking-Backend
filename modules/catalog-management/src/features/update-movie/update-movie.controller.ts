import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { UpdateMovieHandler } from './update-movie.handler';
import { UpdateMovieCommand } from './update-movie.command';
import { UpdateMovieValidator } from './update-movie.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('movies')
export class UpdateMovieController {
  constructor(private readonly handler: UpdateMovieHandler) {}

  @Patch(':movie_uuid')
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(
    @Param('movie_uuid', ParseUUIDPipe) movie_uuid: string,
    @Body() body: UpdateMovieValidator,
  ) {
    const command = new UpdateMovieCommand(movie_uuid, body);
    return this.handler.handle(command);
  }
}
