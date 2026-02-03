import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as XLSX from 'xlsx';
import * as csv from 'csv-parser';
import * as fs from 'fs';

@Injectable()
export class DataImportService {
  constructor(private prisma: PrismaService) {}

  async previewFile(filePath: string, fileType: 'excel' | 'csv', limit: number = 10) {
    let data: any[] = [];

    if (fileType === 'excel') {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = XLSX.utils.sheet_to_json(worksheet);
    } else if (fileType === 'csv') {
      data = await this.readCSV(filePath, limit);
    }

    return {
      totalRows: data.length,
      columns: data.length > 0 ? Object.keys(data[0]) : [],
      preview: data.slice(0, limit),
    };
  }

  async importProducts(
    companyId: string,
    filePath: string,
    fileType: 'excel' | 'csv',
    mapping: Record<string, string>,
  ) {
    let data: any[] = [];

    if (fileType === 'excel') {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = XLSX.utils.sheet_to_json(worksheet);
    } else if (fileType === 'csv') {
      data = await this.readCSV(filePath);
    }

    const importRecord = await this.prisma.dataImport.create({
      data: {
        companyId,
        filename: filePath.split('/').pop() || 'import',
        filePath,
        fileType,
        status: 'processing',
        mapping,
      },
    });

    const errors: any[] = [];
    let importedCount = 0;
    let skippedCount = 0;

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        const productData: any = {};

        // Map columns
        for (const [targetField, sourceColumn] of Object.entries(mapping)) {
          if (row[sourceColumn] !== undefined) {
            productData[targetField] = row[sourceColumn];
          }
        }

        // Validate required fields
        if (!productData.name || !productData.code) {
          skippedCount++;
          errors.push({
            row: i + 1,
            error: 'Missing required fields: name or code',
          });
          continue;
        }

        // Check for duplicates
        const existing = await this.prisma.product.findFirst({
          where: {
            companyId,
            code: productData.code,
          },
        });

        if (existing) {
          skippedCount++;
          errors.push({
            row: i + 1,
            error: `Product with code ${productData.code} already exists`,
          });
          continue;
        }

        // Create product
        await this.prisma.product.create({
          data: {
            ...productData,
            companyId,
            currentStock: productData.currentStock || 0,
            minStock: productData.minStock || 0,
            isActive: productData.isActive !== false,
          },
        });

        importedCount++;
      } catch (error) {
        skippedCount++;
        errors.push({
          row: i + 1,
          error: error.message,
        });
      }
    }

    await this.prisma.dataImport.update({
      where: { id: importRecord.id },
      data: {
        status: errors.length === 0 ? 'completed' : 'completed',
        errors: errors.length > 0 ? errors : null,
        importedCount,
        skippedCount,
      },
    });

    return {
      importedCount,
      skippedCount,
      errors,
    };
  }

  async findAll(companyId: string) {
    return this.prisma.dataImport.findMany({
      where: { companyId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  private async readCSV(filePath: string, limit?: number): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      let count = 0;

      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
          if (!limit || count < limit) {
            results.push(data);
            count++;
          } else {
            return;
          }
        })
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }
}
