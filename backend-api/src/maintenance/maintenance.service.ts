import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MaintenanceMode } from '@prisma/client';

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  async getStatus() {
    const maintenance = await this.prisma.maintenance.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return maintenance || {
      status: MaintenanceMode.DISABLED,
      message: null,
    };
  }

  async enable(message?: string, allowedCompanyIds?: string[]) {
    const existing = await this.prisma.maintenance.findFirst();

    if (existing) {
      return this.prisma.maintenance.update({
        where: { id: existing.id },
        data: {
          status: MaintenanceMode.ENABLED,
          message,
          allowedCompanyIds: allowedCompanyIds || [],
        },
      });
    }

    return this.prisma.maintenance.create({
      data: {
        status: MaintenanceMode.ENABLED,
        message,
        allowedCompanyIds: allowedCompanyIds || [],
      },
    });
  }

  async disable() {
    const existing = await this.prisma.maintenance.findFirst();

    if (existing) {
      return this.prisma.maintenance.update({
        where: { id: existing.id },
        data: {
          status: MaintenanceMode.DISABLED,
        },
      });
    }

    return { message: 'Maintenance mode already disabled' };
  }

  async isAllowed(companyId: string): Promise<boolean> {
    const maintenance = await this.getStatus();

    if (maintenance.status === MaintenanceMode.DISABLED) {
      return true;
    }

    const allowedIds = (maintenance.allowedCompanyIds as any) || [];
    return allowedIds.includes(companyId);
  }
}
