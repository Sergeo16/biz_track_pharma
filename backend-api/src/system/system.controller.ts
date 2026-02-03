import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SystemService } from './system.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('system')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@Controller('system')
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  @Get('config')
  @ApiOperation({ summary: 'Get all system configs' })
  async getAllConfigs(@Body('category') category?: string) {
    return this.systemService.getAllConfigs(category);
  }

  @Get('config/:key')
  @ApiOperation({ summary: 'Get system config by key' })
  async getConfig(@Param('key') key: string) {
    const config = await this.systemService.getConfig(key);
    if (!config) {
      return { value: null };
    }
    return config;
  }

  @Post('config')
  @ApiOperation({ summary: 'Set system config' })
  async setConfig(
    @Body('key') key: string,
    @Body('value') value: any,
    @Body('description') description?: string,
    @Body('category') category?: string,
  ) {
    return this.systemService.setConfig(key, value, description, category);
  }
}
