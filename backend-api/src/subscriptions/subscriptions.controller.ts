import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current subscription' })
  findOne(@CurrentUser() user: any) {
    return this.subscriptionsService.findOne(user.companyId);
  }

  @Patch()
  @ApiOperation({ summary: 'Update subscription' })
  update(
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
    @CurrentUser() user: any,
  ) {
    return this.subscriptionsService.update(user.companyId, updateSubscriptionDto);
  }

  @Patch('cancel')
  @ApiOperation({ summary: 'Cancel subscription' })
  cancel(@CurrentUser() user: any) {
    return this.subscriptionsService.cancel(user.companyId);
  }
}
