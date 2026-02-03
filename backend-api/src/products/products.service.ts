import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto, companyId: string) {
    return this.prisma.product.create({
      data: {
        ...createProductDto,
        companyId,
      },
    });
  }

  async findAll(companyId: string, filters?: any) {
    const where: any = { companyId };

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { code: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.product.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, companyId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, companyId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, companyId: string) {
    await this.findOne(id, companyId);

    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
    });
  }

  async remove(id: string, companyId: string) {
    await this.findOne(id, companyId);

    await this.prisma.product.delete({
      where: { id },
    });

    return { message: 'Product deleted successfully' };
  }

  async updateStock(id: string, quantity: number, type: string, reason?: string, referenceId?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let newStock = product.currentStock;

    if (type === 'in' || type === 'purchase') {
      newStock += quantity;
    } else if (type === 'out' || type === 'sale') {
      newStock -= quantity;
    } else if (type === 'adjustment') {
      newStock = quantity;
    }

    // Update product stock
    await this.prisma.product.update({
      where: { id },
      data: { currentStock: newStock },
    });

    // Create stock history
    await this.prisma.stockHistory.create({
      data: {
        productId: id,
        quantity,
        type,
        reason,
        referenceId,
      },
    });

    return { currentStock: newStock };
  }

  async getLowStockProducts(companyId: string) {
    return this.prisma.product.findMany({
      where: {
        companyId,
        isActive: true,
        currentStock: {
          lte: this.prisma.product.fields.minStock,
        },
      },
      orderBy: {
        currentStock: 'asc',
      },
    });
  }

  async getExpiringProducts(companyId: string, days: number = 30) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return this.prisma.product.findMany({
      where: {
        companyId,
        isActive: true,
        expiryDate: {
          lte: date,
          gte: new Date(),
        },
      },
      orderBy: {
        expiryDate: 'asc',
      },
    });
  }
}
