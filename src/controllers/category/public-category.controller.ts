import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard, Public } from 'src/guards/jwt-auth.guard';
import { PermissionGuard } from 'src/guards/permission.guard';
import { CategoryService } from 'src/services/category.service';
import { BaseController } from '../base/base.controller';

@Controller('public/categories')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class PublicCategoryController extends BaseController {
  constructor(private readonly categoryService: CategoryService) {
    super();
  }

  /** Active categories by type code (e.g. TEMPLATE_TYPE) for landing / public UIs. */
  @Public()
  @Get(':typeCode')
  async listByType(@Param('typeCode') typeCode: string, @Res() res: Response) {
    try {
      const data = await this.categoryService.findPublicByCategoryTypeCode(typeCode);
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }
}
