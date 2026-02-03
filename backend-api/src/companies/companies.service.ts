import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { SubscriptionStatus } from '@prisma/client';

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async create(createCompanyDto: CreateCompanyDto, currentUser: any) {
    // Only super admin can create companies
    if (currentUser.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only super admin can create companies');
    }

    // Generate slug from name
    const slug = createCompanyDto.slug || this.generateSlug(createCompanyDto.name);

    // Check if slug exists
    const existing = await this.prisma.company.findUnique({
      where: { slug },
    });

    if (existing) {
      throw new BadRequestException('Company slug already exists');
    }

    const company = await this.prisma.company.create({
      data: {
        ...createCompanyDto,
        slug,
        features: {
          create: {
            dashboard: true,
            aiModules: true,
            alerts: true,
            reports: true,
            payments: true,
            export: true,
          },
        },
        subscription: {
          create: {
            status: SubscriptionStatus.TRIAL,
            planType: 'monthly',
            modules: {},
            pricePerModule: {},
            trialStartDate: new Date(),
            trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
            trialDuration: 14,
          },
        },
      },
      include: {
        features: true,
        subscription: true,
      },
    });

    return company;
  }

  async findAll(currentUser: any) {
    const where: any = {};

    // Non-super-admin can only see their company
    if (currentUser.role !== 'SUPER_ADMIN') {
      where.id = currentUser.companyId;
    }

    return this.prisma.company.findMany({
      where,
      include: {
        features: true,
        subscription: true,
        _count: {
          select: {
            users: true,
            products: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, currentUser: any) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        features: true,
        subscription: true,
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    // Check access
    if (currentUser.role !== 'SUPER_ADMIN' && company.id !== currentUser.companyId) {
      throw new ForbiddenException('Access denied');
    }

    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto, currentUser: any) {
    const company = await this.findOne(id, currentUser);

    // Only super admin or company owner can update
    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'COMPANY_OWNER') {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Company owner can only update their own company
    if (currentUser.role === 'COMPANY_OWNER' && company.id !== currentUser.companyId) {
      throw new ForbiddenException('Cannot update another company');
    }

    return this.prisma.company.update({
      where: { id },
      data: updateCompanyDto,
      include: {
        features: true,
        subscription: true,
      },
    });
  }

  async updateFeatures(id: string, features: any, currentUser: any) {
    const company = await this.findOne(id, currentUser);

    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'COMPANY_OWNER') {
      throw new ForbiddenException('Insufficient permissions');
    }

    return this.prisma.companyFeature.update({
      where: { companyId: id },
      data: features,
    });
  }

  async remove(id: string, currentUser: any) {
    // Only super admin can delete companies
    if (currentUser.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only super admin can delete companies');
    }

    await this.prisma.company.delete({
      where: { id },
    });

    return { message: 'Company deleted successfully' };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
