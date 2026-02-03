import { Controller, Get, Post, Param, Query, UseGuards, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('daily-sales')
  @ApiOperation({ summary: 'Generate daily sales report' })
  generateDailySales(
    @Query('date') date: string,
    @CurrentUser() user: any,
  ) {
    const reportDate = date ? new Date(date) : new Date();
    return this.reportsService.generateDailySalesReport(user.companyId, reportDate);
  }

  @Post('monthly')
  @ApiOperation({ summary: 'Generate monthly report' })
  generateMonthly(
    @Query('year') year: number,
    @Query('month') month: number,
    @CurrentUser() user: any,
  ) {
    return this.reportsService.generateMonthlyReport(user.companyId, year, month);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reports' })
  findAll(@CurrentUser() user: any, @Query() filters: any) {
    return this.reportsService.findAll(user.companyId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reportsService.findOne(id, user.companyId);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Download report as PDF' })
  async downloadPDF(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Res() res: Response,
  ) {
    const pdf = await this.reportsService.generatePDF(id, user.companyId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-${id}.pdf`);
    res.send(pdf);
  }
}
