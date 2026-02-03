import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentProvider, PaymentStatus } from '@prisma/client';
import { KkiapayProvider } from './providers/kkiapay.provider';
import { FedapayProvider } from './providers/fedapay.provider';
import { BjpayProvider } from './providers/bjpay.provider';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private kkiapayProvider: KkiapayProvider,
    private fedapayProvider: FedapayProvider,
    private bjpayProvider: BjpayProvider,
  ) {}

  private getProvider(provider: PaymentProvider) {
    switch (provider) {
      case PaymentProvider.KKIAPAY:
        return this.kkiapayProvider;
      case PaymentProvider.FEDAPAY:
        return this.fedapayProvider;
      case PaymentProvider.BJPAY:
        return this.bjpayProvider;
      default:
        throw new BadRequestException('Invalid payment provider');
    }
  }

  async create(createPaymentDto: CreatePaymentDto, companyId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const provider = this.getProvider(createPaymentDto.provider);

    // Initialize payment with provider
    const paymentData = await provider.initializePayment({
      amount: createPaymentDto.amount,
      currency: createPaymentDto.currency || 'XOF',
      modules: createPaymentDto.modules,
      companyId,
      subscriptionId: subscription.id,
    });

    // Create payment record
    const payment = await this.prisma.payment.create({
      data: {
        subscriptionId: subscription.id,
        amount: createPaymentDto.amount,
        currency: createPaymentDto.currency || 'XOF',
        status: PaymentStatus.PENDING,
        provider: createPaymentDto.provider,
        providerTransactionId: paymentData.transactionId,
        providerResponse: paymentData,
        modules: createPaymentDto.modules,
        periodStart: createPaymentDto.periodStart || new Date(),
        periodEnd: createPaymentDto.periodEnd || new Date(),
      },
    });

    return {
      payment,
      paymentUrl: paymentData.paymentUrl,
    };
  }

  async verify(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        subscription: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const provider = this.getProvider(payment.provider);
    const verification = await provider.verifyPayment(payment.providerTransactionId);

    // Update payment status
    const updatedPayment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: verification.status === 'completed' ? PaymentStatus.COMPLETED : PaymentStatus.FAILED,
        providerResponse: verification,
      },
    });

    // If payment successful, activate subscription
    if (verification.status === 'completed') {
      // Update subscription
      await this.prisma.subscription.update({
        where: { id: payment.subscriptionId },
        data: {
          status: 'ACTIVE',
          currentPeriodStart: payment.periodStart,
          currentPeriodEnd: payment.periodEnd,
          modules: payment.modules,
        },
      });
    }

    return updatedPayment;
  }

  async handleWebhook(provider: PaymentProvider, payload: any, signature: string) {
    const providerInstance = this.getProvider(provider);
    const isValid = await providerInstance.verifyWebhookSignature(payload, signature);

    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const transactionId = providerInstance.extractTransactionId(payload);
    const payment = await this.prisma.payment.findFirst({
      where: {
        provider,
        providerTransactionId: transactionId,
      },
      include: {
        subscription: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const status = providerInstance.extractStatus(payload);
    const paymentStatus = status === 'success' || status === 'completed' 
      ? PaymentStatus.COMPLETED 
      : PaymentStatus.FAILED;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: paymentStatus,
        webhookData: payload,
      },
    });

    if (paymentStatus === PaymentStatus.COMPLETED) {
      await this.prisma.subscription.update({
        where: { id: payment.subscriptionId },
        data: {
          status: 'ACTIVE',
          currentPeriodStart: payment.periodStart,
          currentPeriodEnd: payment.periodEnd,
          modules: payment.modules,
        },
      });
    }

    return { success: true };
  }

  async findAll(companyId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
    });

    if (!subscription) {
      return [];
    }

    return this.prisma.payment.findMany({
      where: { subscriptionId: subscription.id },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, companyId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const payment = await this.prisma.payment.findFirst({
      where: {
        id,
        subscriptionId: subscription.id,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
}
