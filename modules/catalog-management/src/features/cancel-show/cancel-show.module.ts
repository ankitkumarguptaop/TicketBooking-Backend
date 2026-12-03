import { Module } from '@nestjs/common';
import { CancelShowController } from './cancel-show.controller';
import { CancelShowHandler } from './cancel-show.handler';

@Module({
  controllers: [CancelShowController],
  providers: [CancelShowHandler],
})
export class CancelShowModule {}
