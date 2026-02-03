import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CompanyGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const companyId = request.params.companyId || request.body.companyId;

    // Super admin can access all companies
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // User must belong to the company
    if (user.companyId !== companyId) {
      throw new ForbiddenException('Access denied to this company');
    }

    // Load company and check if active
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company || !company.isActive) {
      throw new ForbiddenException('Company not found or inactive');
    }

    request.company = company;
    return true;
  }
}
