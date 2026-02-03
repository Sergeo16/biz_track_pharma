import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { ProductsService } from '../products/products.service';

@Injectable()
export class SalesService {
  constructor(
    private prisma: PrismaService,
    private productsService: ProductsService,
  ) {}

  async create(createSaleDto: CreateSaleDto, companyId: string, cashierId?: string) {
    // Calculate totals
    let totalAmount = 0;
    const items = [];

    for (const item of createSaleDto.items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, companyId },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      if (product.currentStock < item.quantity) {
        throw new Error(`Insufficient stock for product ${product.name}`);
      }

      const itemTotal = (item.unitPrice || product.sellingPrice) * item.quantity - (item.discount || 0);
      totalAmount += itemTotal;

      items.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice || product.sellingPrice,
        totalPrice: itemTotal,
        discount: item.discount || 0,
      });
    }

    const discount = createSaleDto.discount || 0;
    const tax = createSaleDto.tax || 0;
    const finalAmount = totalAmount - discount + tax;

    // Generate sale number
    const saleNumber = await this.generateSaleNumber(companyId);

    // Create sale
    const sale = await this.prisma.sale.create({
      data: {
        companyId,
        saleNumber,
        totalAmount,
        discount,
        tax,
        finalAmount,
        customerName: createSaleDto.customerName,
        customerPhone: createSaleDto.customerPhone,
        cashierId,
        notes: createSaleDto.notes,
        items: {
          create: items,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Update stock for each product
    for (const item of items) {
      await this.productsService.updateStock(
        item.productId,
        item.quantity,
        'sale',
        `Sale ${saleNumber}`,
        sale.id,
      );
    }

    return sale;
  }

  async findAll(companyId: string, filters?: any) {
    const where: any = { companyId };

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    return this.prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, companyId: string) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, companyId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale;
  }

  async getDashboardStats(companyId: string, period: 'day' | 'week' | 'month' = 'day') {
    const now = new Date();
    const startDate = new Date();

    if (period === 'day') {
      startDate.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    }

    const sales = await this.prisma.sale.findMany({
      where: {
        companyId,
        createdAt: {
          gte: startDate,
        },
      },
    });

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.finalAmount, 0);
    const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0;

    return {
      period,
      totalSales,
      totalRevenue,
      averageSale,
      startDate,
      endDate: now,
    };
  }

  private async generateSaleNumber(companyId: string): Promise<string> {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    const prefix = company?.slug?.toUpperCase().substring(0, 3) || 'SAL';
    const timestamp = Date.now().toString().slice(-8);
    return `${prefix}-${timestamp}`;
  }
}
