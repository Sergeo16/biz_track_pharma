import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { AlertType } from '@prisma/client';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  async create(createAlertDto: CreateAlertDto, companyId: string, createdById?: string) {
    return this.prisma.alert.create({
      data: {
        type: createAlertDto.type,
        title: createAlertDto.title,
        message: createAlertDto.message,
        severity: createAlertDto.severity || 'info',
        data: createAlertDto.data || {},
        channels: createAlertDto.channels || ['IN_APP'],
        companyId,
        createdById: createdById || null,
      },
    });
  }

  async findAll(companyId: string, filters?: any) {
    const where: any = { companyId };

    if (filters?.type) {
      where.type = filters.type;
    }

    if (filters?.read !== undefined) {
      where.read = filters.read === 'true';
    }

    return this.prisma.alert.findMany({
      where,
      include: {
        rule: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, companyId: string) {
    const alert = await this.prisma.alert.findFirst({
      where: { id, companyId },
      include: {
        rule: true,
        createdBy: true,
      },
    });

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    return alert;
  }

  async markAsRead(id: string, companyId: string) {
    return this.prisma.alert.updateMany({
      where: { id, companyId },
      data: {
        read: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(companyId: string) {
    return this.prisma.alert.updateMany({
      where: { companyId, read: false },
      data: {
        read: true,
        readAt: new Date(),
      },
    });
  }

  async checkStockRupture(companyId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        companyId,
        isActive: true,
      },
    });

    const alerts = [];

    for (const product of products) {
      if (product.currentStock <= product.minStock) {
        const existingAlert = await this.prisma.alert.findFirst({
          where: {
            companyId,
            type: AlertType.STOCK_RUPTURE,
            data: {
              path: ['productId'],
              equals: product.id,
            },
            createdAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
            },
          },
        });

        if (!existingAlert) {
          const alert = await this.prisma.alert.create({
            data: {
              companyId,
              type: AlertType.STOCK_RUPTURE,
              title: `Stock faible: ${product.name}`,
              message: `Le produit "${product.name}" a un stock faible (${product.currentStock} ${product.unit}). Stock minimum: ${product.minStock} ${product.unit}`,
              severity: product.currentStock === 0 ? 'critical' : 'warning',
              data: {
                productId: product.id,
                productName: product.name,
                currentStock: product.currentStock,
                minStock: product.minStock,
              },
              channels: ['IN_APP', 'EMAIL'],
              sentChannels: [],
            },
          });

          alerts.push(alert);
        }
      }
    }

    return alerts;
  }

  async checkExpiration(companyId: string, days: number = 30) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const products = await this.prisma.product.findMany({
      where: {
        companyId,
        isActive: true,
        expiryDate: {
          lte: date,
          gte: new Date(),
        },
      },
    });

    const alerts = [];

    for (const product of products) {
      if (!product.expiryDate) continue;

      const daysUntilExpiry = Math.ceil(
        (product.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
      );

      const thresholds = [365, 180, 90, 30, 14, 3];
      const threshold = thresholds.find((t) => daysUntilExpiry <= t);

      if (threshold) {
        const existingAlert = await this.prisma.alert.findFirst({
          where: {
            companyId,
            type: AlertType.EXPIRATION,
            data: {
              path: ['productId'],
              equals: product.id,
            },
            createdAt: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
            },
          },
        });

        if (!existingAlert) {
          const severity = daysUntilExpiry <= 3 ? 'critical' : daysUntilExpiry <= 14 ? 'error' : 'warning';

          const alert = await this.prisma.alert.create({
            data: {
              companyId,
              type: AlertType.EXPIRATION,
              title: `Expiration proche: ${product.name}`,
              message: `Le produit "${product.name}" expire dans ${daysUntilExpiry} jour(s) (${product.expiryDate.toLocaleDateString()})`,
              severity,
              data: {
                productId: product.id,
                productName: product.name,
                expiryDate: product.expiryDate,
                daysUntilExpiry,
              },
              channels: ['IN_APP', 'EMAIL'],
              sentChannels: [],
            },
          });

          alerts.push(alert);
        }
      }
    }

    return alerts;
  }
}
