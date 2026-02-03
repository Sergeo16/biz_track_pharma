import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new sale' })
  create(@Body() createSaleDto: CreateSaleDto, @CurrentUser() user: any) {
    return this.salesService.create(createSaleDto, user.companyId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all sales' })
  findAll(@CurrentUser() user: any, @Query() filters: any) {
    return this.salesService.findAll(user.companyId, filters);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get sales dashboard stats' })
  getDashboardStats(@CurrentUser() user: any, @Query('period') period?: 'day' | 'week' | 'month') {
    return this.salesService.getDashboardStats(user.companyId, period || 'day');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sale by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.salesService.findOne(id, user.companyId);
  }
}
