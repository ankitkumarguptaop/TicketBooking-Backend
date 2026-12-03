import { Module } from '@nestjs/common';
import { DeleteScreenController } from './delete-screen.controller';
import { DeleteScreenHandler } from './delete-screen.handler';

@Module({
  controllers: [DeleteScreenController],
  providers: [DeleteScreenHandler],
})
export class DeleteScreenModule {}
