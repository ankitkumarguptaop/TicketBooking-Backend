import { Module } from '@nestjs/common';
import { MikroOrmShowCatalog } from './mikro-orm-show-catalog';
import { ShowReadModel } from '../repositories/show.read-model';
import { TheatreReadModel } from '../repositories/theatre.read-model';
import { MovieReadModel } from '../repositories/movie.read-model';

@Module({
  providers: [
    MikroOrmShowCatalog,
    ShowReadModel,
    TheatreReadModel,
    MovieReadModel,
  ],
  exports: [MikroOrmShowCatalog],
})
export class ShowCatalogIntegrationModule {}
