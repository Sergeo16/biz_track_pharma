import { Controller, Get, Post, Body, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { DataImportService } from './data-import.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('data-import')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('data-import')
export class DataImportController {
  constructor(private readonly dataImportService: DataImportService) {}

  @Post('preview')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Preview import file' })
  async preview(
    @UploadedFile() file: Express.Multer.File,
    @Body('fileType') fileType: 'excel' | 'csv',
  ) {
    return this.dataImportService.previewFile(file.path, fileType);
  }

  @Post('products')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Import products from file' })
  async importProducts(
    @UploadedFile() file: Express.Multer.File,
    @Body('fileType') fileType: 'excel' | 'csv',
    @Body('mapping') mapping: string,
    @CurrentUser() user: any,
  ) {
    const mappingObj = typeof mapping === 'string' ? JSON.parse(mapping) : mapping;
    return this.dataImportService.importProducts(user.companyId, file.path, fileType, mappingObj);
  }

  @Get()
  @ApiOperation({ summary: 'Get all imports' })
  findAll(@CurrentUser() user: any) {
    return this.dataImportService.findAll(user.companyId);
  }
}
