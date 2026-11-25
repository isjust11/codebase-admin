import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard, Public } from 'src/guards/jwt-auth.guard';
import { PermissionGuard } from 'src/guards/permission.guard';
import { MusicLibraryService } from 'src/services/music-library.service';
import { BaseController } from '../base/base.controller';

@Controller('public/music-library')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class PublicMusicLibraryController extends BaseController {
  constructor(private readonly musicLibraryService: MusicLibraryService) {
    super();
  }

  /** Active tracks for landing / invite editor catalog. */
  @Public()
  @Get()
  async list(@Res() res: Response) {
    try {
      const data = await this.musicLibraryService.findActiveCatalog();
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }
}
