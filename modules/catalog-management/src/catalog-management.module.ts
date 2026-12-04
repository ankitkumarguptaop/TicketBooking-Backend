import { Module } from '@nestjs/common';
import { CatalogManagementMessageDestinationModule } from './infrastructure/message-bus/catalog-management.message-destination.module';
import { GetMovieModule } from './features/get-movie/get-movie.module';
import { ListMoviesModule } from './features/list-movies/list-movies.module';
import { AddMovieModule } from './features/add-movie/add-movie.module';
import { UpdateMovieModule } from './features/update-movie/update-movie.module';
import { DeleteMovieModule } from './features/delete-movie/delete-movie.module';
import { GetTheatreModule } from './features/get-theatre/get-theatre.module';
import { ListTheatresModule } from './features/list-theatres/list-theatres.module';
import { AddTheatreModule } from './features/add-theatre/add-theatre.module';
import { UpdateTheatreModule } from './features/update-theatre/update-theatre.module';
import { AddScreenModule } from './features/add-screen/add-screen.module';
import { DeleteScreenModule } from './features/delete-screen/delete-screen.module';
import { GetScreenLayoutModule } from './features/get-screen-layout/get-screen-layout.module';
import { SetScreenLayoutModule } from './features/set-screen-layout/set-screen-layout.module';
import { GetShowModule } from './features/get-show/get-show.module';
import { ListShowsModule } from './features/list-shows/list-shows.module';
import { ScheduleShowModule } from './features/schedule-show/schedule-show.module';
import { AutoScheduleShowsModule } from './features/auto-schedule-shows/auto-schedule-shows.module';
import { CancelShowModule } from './features/cancel-show/cancel-show.module';

@Module({
  imports: [
    CatalogManagementMessageDestinationModule,
    GetMovieModule,
    ListMoviesModule,
    AddMovieModule,
    UpdateMovieModule,
    DeleteMovieModule,
    GetTheatreModule,
    ListTheatresModule,
    AddTheatreModule,
    UpdateTheatreModule,
    AddScreenModule,
    DeleteScreenModule,
    GetScreenLayoutModule,
    SetScreenLayoutModule,
    GetShowModule,
    ListShowsModule,
    ScheduleShowModule,
    AutoScheduleShowsModule,
    CancelShowModule,
  ],
})
export class CatalogManagementModule {}
