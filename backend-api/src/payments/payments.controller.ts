import { Controller, Get, Post, Body, Param, UseGuards, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaymentProvider } from '@prisma/client';

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  create(@Body() createPaymentDto: CreatePaymentDto, @CurrentUser() user: any) {
    return this.paymentsService.create(createPaymentDto, user.companyId);
  }

  @Post(':id/verify')
  @ApiOperation({ summary: 'Verify payment status' })
  verify(@Param('id') id: string) {
    return this.paymentsService.verify(id);
  }

  @Post('webhook/:provider')
  @ApiOperation({ summary: 'Handle payment webhook' })
  handleWebhook(
    @Param('provider') provider: PaymentProvider,
    @Body() payload: any,
    @Headers('x-signature') signature: string,
  ) {
    return this.paymentsService.handleWebhook(provider, payload, signature);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments' })
  findAll(@CurrentUser() user: any) {
    return this.paymentsService.findAll(user.companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.paymentsService.findOne(id, user.companyId);
  }
}
