import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { ProductsService } from '../products/products.service';

@Injectable()
export class PurchasesService {
  constructor(
    private prisma: PrismaService,
    private productsService: ProductsService,
  ) {}

  async create(createPurchaseDto: CreatePurchaseDto, companyId: string) {
    let totalAmount = 0;
    const items = [];

    for (const item of createPurchaseDto.items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, companyId },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      const itemTotal = item.unitPrice * item.quantity;
      totalAmount += itemTotal;

      items.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: itemTotal,
        expiryDate: item.expiryDate,
      });
    }

    const discount = createPurchaseDto.discount || 0;
    const tax = createPurchaseDto.tax || 0;
    const finalAmount = totalAmount - discount + tax;

    const purchaseNumber = await this.generatePurchaseNumber(companyId);

    const purchase = await this.prisma.purchase.create({
      data: {
        companyId,
        purchaseNumber,
        supplierName: createPurchaseDto.supplierName,
        supplierPhone: createPurchaseDto.supplierPhone,
        totalAmount,
        discount,
        tax,
        finalAmount,
        notes: createPurchaseDto.notes,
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

    // Update stock
    for (const item of items) {
      await this.productsService.updateStock(
        item.productId,
        item.quantity,
        'purchase',
        `Purchase ${purchaseNumber}`,
        purchase.id,
      );

      // Update expiry date if provided
      if (item.expiryDate) {
        await this.prisma.product.update({
          where: { id: item.productId },
          data: { expiryDate: item.expiryDate },
        });
      }
    }

    return purchase;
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

    return this.prisma.purchase.findMany({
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
    const purchase = await this.prisma.purchase.findFirst({
      where: { id, companyId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    return purchase;
  }

  private async generatePurchaseNumber(companyId: string): Promise<string> {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    const prefix = company?.slug?.toUpperCase().substring(0, 3) || 'PUR';
    const timestamp = Date.now().toString().slice(-8);
    return `${prefix}-${timestamp}`;
  }
}
