import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as PDFDocument from 'pdfkit';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async generateDailySalesReport(companyId: string, date: Date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const sales = await this.prisma.sale.findMany({
      where: {
        companyId,
        createdAt: {
          gte: startDate,
          lte: endDate,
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

    const totalRevenue = sales.reduce((sum, sale) => sum + sale.finalAmount, 0);
    const totalSales = sales.length;

    const content = {
      type: 'daily_sales',
      title: `Rapport de Ventes - ${date.toLocaleDateString()}`,
      period: {
        start: startDate,
        end: endDate,
      },
      summary: {
        totalSales,
        totalRevenue,
        averageSale: totalSales > 0 ? totalRevenue / totalSales : 0,
      },
      sales,
    };

    const report = await this.prisma.report.create({
      data: {
        companyId,
        type: 'daily_sales',
        title: content.title,
        content,
        periodStart: startDate,
        periodEnd: endDate,
      },
    });

    return report;
  }

  async generateMonthlyReport(companyId: string, year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const sales = await this.prisma.sale.findMany({
      where: {
        companyId,
        createdAt: {
          gte: startDate,
          lte: endDate,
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

    const totalRevenue = sales.reduce((sum, sale) => sum + sale.finalAmount, 0);
    const totalSales = sales.length;

    // Product performance
    const productStats: Record<string, { quantity: number; revenue: number }> = {};
    for (const sale of sales) {
      for (const item of sale.items) {
        const productId = item.productId;
        if (!productStats[productId]) {
          productStats[productId] = { quantity: 0, revenue: 0 };
        }
        productStats[productId].quantity += item.quantity;
        productStats[productId].revenue += item.totalPrice;
      }
    }

    const content = {
      type: 'monthly_summary',
      title: `Rapport Mensuel - ${month}/${year}`,
      period: {
        start: startDate,
        end: endDate,
      },
      summary: {
        totalSales,
        totalRevenue,
        averageSale: totalSales > 0 ? totalRevenue / totalSales : 0,
      },
      productStats,
      sales,
    };

    const report = await this.prisma.report.create({
      data: {
        companyId,
        type: 'monthly_summary',
        title: content.title,
        content,
        periodStart: startDate,
        periodEnd: endDate,
      },
    });

    return report;
  }

  async findAll(companyId: string, filters?: any) {
    const where: any = { companyId };

    if (filters?.type) {
      where.type = filters.type;
    }

    return this.prisma.report.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, companyId: string) {
    return this.prisma.report.findFirst({
      where: { id, companyId },
    });
  }

  async generatePDF(reportId: string, companyId: string): Promise<Buffer> {
    const report = await this.prisma.report.findFirst({
      where: { id: reportId, companyId },
      include: {
        company: true,
      },
    });

    if (!report) {
      throw new Error('Report not found');
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text(report.title, { align: 'center' });
      doc.moveDown();

      // Company info
      if (report.company) {
        doc.fontSize(12).text(`Entreprise: ${report.company.name}`);
        if (report.company.address) {
          doc.text(`Adresse: ${report.company.address}`);
        }
      }

      doc.moveDown();

      // Content
      const content = report.content as any;
      if (content.summary) {
        doc.fontSize(14).text('Résumé', { underline: true });
        doc.fontSize(12);
        doc.text(`Total ventes: ${content.summary.totalSales}`);
        doc.text(`Revenu total: ${content.summary.totalRevenue.toFixed(2)} FCFA`);
        doc.text(`Vente moyenne: ${content.summary.averageSale.toFixed(2)} FCFA`);
        doc.moveDown();
      }

      // Footer
      doc.fontSize(10).text(
        `Généré le ${new Date().toLocaleDateString()}`,
        50,
        doc.page.height - 50,
        { align: 'center' },
      );

      doc.end();
    });
  }
}
