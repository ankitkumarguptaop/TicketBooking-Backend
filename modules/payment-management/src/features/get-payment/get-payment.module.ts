import { Module } from '@nestjs/common';
import { GetPaymentController } from './get-payment.controller';
import { GetPaymentHandler } from './get-payment.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetPaymentController],
  providers: [GetPaymentHandler, PaymentRepository, ResourceManager],
})
export class GetPaymentModule {}
