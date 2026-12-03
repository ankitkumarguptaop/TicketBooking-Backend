import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AddMovieHandler } from './add-movie.handler';
import { AddMovieCommand } from './add-movie.command';
import { AddMovieValidator } from './add-movie.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('movies')
export class AddMovieController {
  constructor(private readonly handler: AddMovieHandler) {}

  @Post()
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  public async handle(@Body() body: AddMovieValidator) {
    const command = new AddMovieCommand(body);
    return this.handler.handle(command);
  }
}
