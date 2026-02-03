import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('purchases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new purchase' })
  create(@Body() createPurchaseDto: CreatePurchaseDto, @CurrentUser() user: any) {
    return this.purchasesService.create(createPurchaseDto, user.companyId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all purchases' })
  findAll(@CurrentUser() user: any, @Query() filters: any) {
    return this.purchasesService.findAll(user.companyId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get purchase by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.purchasesService.findOne(id, user.companyId);
  }
}
