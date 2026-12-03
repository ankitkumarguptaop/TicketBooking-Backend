import { Module } from '@nestjs/common';
import { AddScreenController } from './add-screen.controller';
import { AddScreenHandler } from './add-screen.handler';

@Module({
  controllers: [AddScreenController],
  providers: [AddScreenHandler],
})
export class AddScreenModule {}
