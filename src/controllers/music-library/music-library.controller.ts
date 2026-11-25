import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { RequirePermission } from 'src/decorators/require-permissions.decorator';
import { MusicLibraryTrackDto } from 'src/dtos/music-library.dto';
import { PaginationParams } from 'src/dtos/filter.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { PermissionGuard } from 'src/guards/permission.guard';
import { MusicLibraryService } from 'src/services/music-library.service';
import { BaseController } from '../base/base.controller';

@Controller('music-library')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class MusicLibraryController extends BaseController {
  constructor(private readonly musicLibraryService: MusicLibraryService) {
    super();
  }

  @Get()
  @RequirePermission('READ', 'music-library')
  async getByPagination(
    @Query('page') page: number,
    @Query('size') size: number,
    @Query('search') search: string,
    @Res() res: Response,
  ) {
    const filter: PaginationParams = { page: page || 1, size: size || 10, search: search || '' };
    try {
      const data = await this.musicLibraryService.findAllWithPagination(filter);
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Get('active')
  @RequirePermission('READ', 'music-library')
  async getActive(@Res() res: Response) {
    try {
      const data = await this.musicLibraryService.findActive();
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Get(':id')
  @RequirePermission('READ', 'music-library')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    try {
      const data = await this.musicLibraryService.findOne(this.decode(id));
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Post()
  @RequirePermission('CREATE', 'music-library')
  async create(@Body() dto: MusicLibraryTrackDto, @Res() res: Response) {
    try {
      const data = await this.musicLibraryService.create(dto);
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Post('upload')
  @RequirePermission('CREATE', 'music-library')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: MusicLibraryTrackDto,
    @Request() req,
    @Res() res: Response,
  ) {
    try {
      if (!file) throw new BadRequestException('Chưa chọn file nhạc');
      const data = await this.musicLibraryService.uploadAndCreate(file, req.user, body || {});
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Put(':id')
  @RequirePermission('UPDATE', 'music-library')
  async update(@Param('id') id: string, @Body() dto: MusicLibraryTrackDto, @Res() res: Response) {
    try {
      const data = await this.musicLibraryService.update(this.decode(id), dto);
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }

  @Delete(':id')
  @RequirePermission('DELETE', 'music-library')
  async remove(@Param('id') id: string, @Res() res: Response) {
    try {
      const data = await this.musicLibraryService.remove(this.decode(id));
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }
}
