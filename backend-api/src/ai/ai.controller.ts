import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('ai')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('predict/stock-rupture')
  @ApiOperation({ summary: 'Predict stock rupture' })
  predictStockRupture(
    @Body('productId') productId: string,
    @CurrentUser() user: any,
  ) {
    return this.aiService.predictStockRupture(user.companyId, productId);
  }

  @Post('optimize/inventory')
  @ApiOperation({ summary: 'Optimize inventory' })
  optimizeInventory(@CurrentUser() user: any) {
    return this.aiService.optimizeInventory(user.companyId);
  }

  @Post('detect/fraud')
  @ApiOperation({ summary: 'Detect fraud and anomalies' })
  detectFraud(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @CurrentUser() user: any,
  ) {
    return this.aiService.detectFraud(
      user.companyId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Post('chat')
  @ApiOperation({ summary: 'AI business assistant chat' })
  chat(
    @Body('query') query: string,
    @CurrentUser() user: any,
  ) {
    return this.aiService.chat(user.companyId, query);
  }

  @Post('insights/generate')
  @ApiOperation({ summary: 'Generate business insights' })
  generateInsights(
    @Query('period') period: 'week' | 'month',
    @CurrentUser() user: any,
  ) {
    return this.aiService.generateInsights(user.companyId, period || 'month');
  }
}
