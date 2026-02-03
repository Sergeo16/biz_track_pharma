import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new company' })
  create(@Body() createCompanyDto: CreateCompanyDto, @CurrentUser() currentUser: any) {
    return this.companiesService.create(createCompanyDto, currentUser);
  }

  @Get()
  @ApiOperation({ summary: 'Get all companies' })
  findAll(@CurrentUser() currentUser: any) {
    return this.companiesService.findAll(currentUser);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get company by ID' })
  findOne(@Param('id') id: string, @CurrentUser() currentUser: any) {
    return this.companiesService.findOne(id, currentUser);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_OWNER)
  @ApiOperation({ summary: 'Update company' })
  update(
    @Param('id') id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @CurrentUser() currentUser: any,
  ) {
    return this.companiesService.update(id, updateCompanyDto, currentUser);
  }

  @Patch(':id/features')
  @Roles(UserRole.SUPER_ADMIN, UserRole.COMPANY_OWNER)
  @ApiOperation({ summary: 'Update company features' })
  updateFeatures(
    @Param('id') id: string,
    @Body() features: any,
    @CurrentUser() currentUser: any,
  ) {
    return this.companiesService.updateFeatures(id, features, currentUser);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete company' })
  remove(@Param('id') id: string, @CurrentUser() currentUser: any) {
    return this.companiesService.remove(id, currentUser);
  }
}
