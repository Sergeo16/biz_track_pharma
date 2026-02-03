import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { SubscriptionStatus } from '@prisma/client';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async findOne(companyId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
      include: {
        company: true,
        payments: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async update(companyId: string, updateSubscriptionDto: UpdateSubscriptionDto) {
    const subscription = await this.findOne(companyId);

    const updateData: any = {};

    if (updateSubscriptionDto.modules) {
      updateData.modules = updateSubscriptionDto.modules;
    }

    if (updateSubscriptionDto.planType) {
      updateData.planType = updateSubscriptionDto.planType;
    }

    if (updateSubscriptionDto.autoRenew !== undefined) {
      updateData.autoRenew = updateSubscriptionDto.autoRenew;
    }

    return this.prisma.subscription.update({
      where: { companyId },
      data: updateData,
      include: {
        company: true,
      },
    });
  }

  async activate(companyId: string, periodStart: Date, periodEnd: Date) {
    return this.prisma.subscription.update({
      where: { companyId },
      data: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
      },
    });
  }

  async suspend(companyId: string) {
    return this.prisma.subscription.update({
      where: { companyId },
      data: {
        status: SubscriptionStatus.SUSPENDED,
      },
    });
  }

  async cancel(companyId: string) {
    return this.prisma.subscription.update({
      where: { companyId },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
        autoRenew: false,
      },
    });
  }

  async checkExpiry() {
    const now = new Date();
    const expired = await this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: {
          lt: now,
        },
      },
    });

    for (const sub of expired) {
      await this.prisma.subscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.EXPIRED,
        },
      });
    }

    return { expired: expired.length };
  }
}
