import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto, currentUser: any) {
    // Only super admin or company owner can create users
    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'COMPANY_OWNER') {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Company owner can only create users for their company
    if (currentUser.role === 'COMPANY_OWNER' && createUserDto.companyId !== currentUser.companyId) {
      throw new ForbiddenException('Cannot create user for another company');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    return this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(companyId?: string, currentUser?: any) {
    const where: any = {};

    // Super admin can see all users
    if (currentUser?.role === 'SUPER_ADMIN') {
      if (companyId) {
        where.companyId = companyId;
      }
    } else {
      // Others can only see users from their company
      where.companyId = currentUser?.companyId;
    }

    return this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, currentUser: any) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        companyId: true,
        company: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check access
    if (currentUser.role !== 'SUPER_ADMIN' && user.companyId !== currentUser.companyId) {
      throw new ForbiddenException('Access denied');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto, currentUser: any) {
    const user = await this.findOne(id, currentUser);

    // Check permissions
    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'COMPANY_OWNER') {
      throw new ForbiddenException('Insufficient permissions');
    }

    if (currentUser.role === 'COMPANY_OWNER' && user.companyId && user.companyId !== currentUser.companyId) {
      throw new ForbiddenException('Cannot update user from another company');
    }

    const updateData: any = { ...updateUserDto };

    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });
  }

  async remove(id: string, currentUser: any) {
    const user = await this.findOne(id, currentUser);

    // Only super admin can delete users
    if (currentUser.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only super admin can delete users');
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'User deleted successfully' };
  }
}
