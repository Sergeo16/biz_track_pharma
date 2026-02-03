import { Controller, Get, Post, Body, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new alert' })
  create(@Body() createAlertDto: CreateAlertDto, @CurrentUser() user: any) {
    return this.alertsService.create(createAlertDto, user.companyId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all alerts' })
  findAll(@CurrentUser() user: any, @Query() filters: any) {
    // SUPER_ADMIN n'a pas de companyId, retourner un tableau vide
    if (!user.companyId) {
      return [];
    }
    return this.alertsService.findAll(user.companyId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get alert by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.alertsService.findOne(id, user.companyId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark alert as read' })
  markAsRead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.alertsService.markAsRead(id, user.companyId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all alerts as read' })
  markAllAsRead(@CurrentUser() user: any) {
    // SUPER_ADMIN n'a pas de companyId, rien à faire
    if (!user.companyId) {
      return { count: 0 };
    }
    return this.alertsService.markAllAsRead(user.companyId);
  }
}
