import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { KkiapayProvider } from './providers/kkiapay.provider';
import { FedapayProvider } from './providers/fedapay.provider';
import { BjpayProvider } from './providers/bjpay.provider';

@Module({
  imports: [PrismaModule, SubscriptionsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, KkiapayProvider, FedapayProvider, BjpayProvider],
  exports: [PaymentsService],
})
export class PaymentsModule {}
