import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { Locale } from 'src/decorators/locale.decorator';
import { SupportedLocale } from 'src/constants/messages';
import { JwtAuthGuard, Public } from 'src/guards/jwt-auth.guard';
import { PermissionGuard } from 'src/guards/permission.guard';
import { SubscriptionPlanService } from 'src/services/subscription-plan.service';
import { BaseController } from '../base/base.controller';

@Controller('public/subscription-plans')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class PublicSubscriptionPlanController extends BaseController {
  constructor(private readonly planService: SubscriptionPlanService) {
    super();
  }

  /** Active plans for landing pricing (lean marketing payload). */
  @Public()
  @Get()
  async list(
    @Query('activeOnly') activeOnly: string,
    @Query('locale') localeQuery: string,
    @Locale() localeHeader: SupportedLocale,
    @Res() res: Response,
  ) {
    try {
      const onlyActive = activeOnly !== 'false';
      const locale: SupportedLocale =
        localeQuery === 'en' || localeQuery === 'vi' ? localeQuery : localeHeader || 'vi';
      const data = await this.planService.findPublicCatalog(onlyActive, locale);
      return this.success(res, data);
    } catch (error) {
      return this.error(res, error);
    }
  }
}
