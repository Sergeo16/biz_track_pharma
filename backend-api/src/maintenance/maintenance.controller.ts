import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MaintenanceService } from './maintenance.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('maintenance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get()
  @ApiOperation({ summary: 'Get maintenance status' })
  getStatus() {
    return this.maintenanceService.getStatus();
  }

  @Post('enable')
  @ApiOperation({ summary: 'Enable maintenance mode' })
  enable(
    @Body('message') message?: string,
    @Body('allowedCompanyIds') allowedCompanyIds?: string[],
  ) {
    return this.maintenanceService.enable(message, allowedCompanyIds);
  }

  @Post('disable')
  @ApiOperation({ summary: 'Disable maintenance mode' })
  disable() {
    return this.maintenanceService.disable();
  }
}
