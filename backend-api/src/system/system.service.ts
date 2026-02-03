import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SystemService {
  constructor(private prisma: PrismaService) {}

  async getConfig(key: string) {
    const config = await this.prisma.systemConfig.findUnique({
      where: { key },
    });

    if (!config) {
      return null;
    }

    return {
      id: config.id,
      key: config.key,
      value: config.value,
      description: config.description,
      category: config.category,
    };
  }

  async setConfig(key: string, value: any, description?: string, category?: string) {
    return this.prisma.systemConfig.upsert({
      where: { key },
      update: {
        value,
        description,
        category,
      },
      create: {
        key,
        value,
        description,
        category,
      },
    });
  }

  async getAllConfigs(category?: string) {
    const where: any = {};
    if (category) {
      where.category = category;
    }

    return this.prisma.systemConfig.findMany({
      where,
      orderBy: {
        key: 'asc',
      },
    });
  }
}
