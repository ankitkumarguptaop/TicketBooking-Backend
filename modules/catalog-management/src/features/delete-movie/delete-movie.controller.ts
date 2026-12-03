import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { DeleteMovieHandler } from './delete-movie.handler';
import { DeleteMovieCommand } from './delete-movie.command';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('movies')
export class DeleteMovieController {
  constructor(private readonly handler: DeleteMovieHandler) {}

  @Delete(':movie_uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Param('movie_uuid', ParseUUIDPipe) movie_uuid: string) {
    const command = new DeleteMovieCommand(movie_uuid);
    return this.handler.handle(command);
  }
}
