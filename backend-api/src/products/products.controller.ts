import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  create(@Body() createProductDto: CreateProductDto, @CurrentUser() user: any) {
    return this.productsService.create(createProductDto, user.companyId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  findAll(@CurrentUser() user: any, @Query() filters: any) {
    // SUPER_ADMIN n'a pas de companyId, retourner un tableau vide
    if (!user.companyId) {
      return [];
    }
    return this.productsService.findAll(user.companyId, filters);
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get low stock products' })
  getLowStock(@CurrentUser() user: any) {
    return this.productsService.getLowStockProducts(user.companyId);
  }

  @Get('expiring')
  @ApiOperation({ summary: 'Get expiring products' })
  getExpiring(@CurrentUser() user: any, @Query('days') days?: number) {
    return this.productsService.getExpiringProducts(user.companyId, days ? parseInt(days.toString()) : 30);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.productsService.findOne(id, user.companyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update product' })
  update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: any,
  ) {
    return this.productsService.update(id, updateProductDto, user.companyId);
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Update product stock' })
  updateStock(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('quantity') quantity: number,
    @Body('type') type: string,
    @Body('reason') reason?: string,
    @Body('referenceId') referenceId?: string,
  ) {
    return this.productsService.updateStock(id, quantity, type, reason, referenceId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete product' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.productsService.remove(id, user.companyId);
  }
}
