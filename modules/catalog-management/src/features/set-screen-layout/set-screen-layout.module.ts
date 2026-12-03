import { Module } from '@nestjs/common';
import { SetScreenLayoutController } from './set-screen-layout.controller';
import { SetScreenLayoutHandler } from './set-screen-layout.handler';

@Module({
  controllers: [SetScreenLayoutController],
  providers: [SetScreenLayoutHandler],
})
export class SetScreenLayoutModule {}
