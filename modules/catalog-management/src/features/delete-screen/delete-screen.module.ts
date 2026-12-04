import { Module } from '@nestjs/common';
import { DeleteScreenController } from './delete-screen.controller';
import { DeleteScreenHandler } from './delete-screen.handler';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';

@Module({
  controllers: [DeleteScreenController],
  providers: [DeleteScreenHandler, ScreenRepository, ShowRepository],
})
export class DeleteScreenModule {}
