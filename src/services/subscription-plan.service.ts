import { Injectable, NotFoundException } from '@nestjs/common';
import { getMessages, SupportedLocale } from 'src/constants/messages';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SubscriptionPlan } from '../entities/subscription-plan.entity';
import { SubscriptionPlanEnum } from 'src/enums/subscription-plan.enum';
import {
  CreateSubscriptionPlanDto,
  UpdateSubscriptionPlanDto,
} from '../dtos/subscription-plan.dto';

@Injectable()
export class SubscriptionPlanService {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private readonly planRepository: Repository<SubscriptionPlan>,
  ) { }

  async findAll(activeOnly = false): Promise<SubscriptionPlan[]> {
    const qb = this.planRepository.createQueryBuilder('p').orderBy('p.sortOrder', 'ASC');
    if (activeOnly) {
      qb.andWhere('p.isActive = :active', { active: true });
    }
    return qb.getMany();
  }

  /** Lean catalog for public pricing pages. Locale picks localized name/description/features. */
  async findPublicCatalog(activeOnly = true, locale: SupportedLocale = 'vi') {
    const plans = await this.findAll(activeOnly);
    const en = locale === 'en';
    return plans.map((p) => {
      const name = en ? p.nameEn || p.name : p.name;
      const description = en ? p.descriptionEn || p.description : p.description;
      return {
        id: p.id,
        code: p.code,
        name,
        nameEn: p.nameEn,
        description,
        descriptionEn: p.descriptionEn,
        price: p.price != null ? Number(p.price) : null,
        discountPrice: p.discountPrice != null ? Number(p.discountPrice) : null,
        periodType: p.periodType,
        isLifetime: !!p.isLifetime,
        isPopular: !!p.isPopular,
        sortOrder: p.sortOrder,
        isActive: !!p.isActive,
        storageLimitBytes: p.storageLimitBytes,
        shareLimitPerPeriod: p.shareLimitPerPeriod,
        downloadLimitPerPeriod: p.downloadLimitPerPeriod,
        features: this.publicFeatures(p, locale),
        featuresRaw: p.features || null,
        featuresEnRaw: p.featuresEn || null,
      };
    });
  }

  private splitBullets(raw?: string | null): string[] {
    if (!raw?.trim()) return [];
    return raw
      .split(/\n|•|;/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private publicFeatures(plan: SubscriptionPlan, locale: SupportedLocale = 'vi'): string[] {
    const en = locale === 'en';
    const configured = this.splitBullets(en ? plan.featuresEn || plan.features : plan.features);
    if (configured.length) return configured.slice(0, 10);

    const features: string[] = [];
    const storage = Number(plan.storageLimitBytes || 0);
    if (storage > 0) {
      features.push(en ? `Storage ${this.formatBytes(storage)}` : `Lưu trữ ${this.formatBytes(storage)}`);
    }

    if (plan.shareLimitPerPeriod > 0) {
      features.push(
        en
          ? `${plan.shareLimitPerPeriod} shares / period`
          : `${plan.shareLimitPerPeriod} lượt chia sẻ / kỳ`,
      );
    }
    if (plan.downloadLimitPerPeriod > 0) {
      features.push(
        en
          ? `${plan.downloadLimitPerPeriod} downloads / period`
          : `${plan.downloadLimitPerPeriod} lượt tải / kỳ`,
      );
    }

    if (plan.code === SubscriptionPlanEnum.FREE) {
      features.push(
        ...(en
          ? ['Basic templates', '1 active event', 'RSVP & wishes']
          : ['Mẫu cơ bản', '1 sự kiện đang hoạt động', 'RSVP & lời chúc cơ bản']),
      );
    } else if (
      plan.code === SubscriptionPlanEnum.PRO_MONTHLY ||
      plan.code === SubscriptionPlanEnum.PRO_YEAR ||
      plan.code === SubscriptionPlanEnum.RB_MONTH ||
      plan.code === SubscriptionPlanEnum.RB_YEAR ||
      plan.code === SubscriptionPlanEnum.RB_6MONTH
    ) {
      features.push(
        ...(en
          ? ['Premium templates', 'Music & advanced effects', 'Unlimited guest management']
          : ['Mẫu Premium', 'Nhạc & hiệu ứng nâng cao', 'Quản lý khách không giới hạn']),
      );
    } else if (
      plan.code === SubscriptionPlanEnum.ULTRA ||
      plan.code === SubscriptionPlanEnum.LIFETIME ||
      plan.code === SubscriptionPlanEnum.RB_LIFETIME
    ) {
      features.push(
        ...(en
          ? ['All Premium templates', 'Priority support', 'Long-term / lifetime access']
          : ['Toàn bộ mẫu Premium', 'Ưu tiên hỗ trợ', 'Dùng lâu dài / trọn đời']),
      );
    }

    return Array.from(new Set(features)).slice(0, 8);
  }

  private formatBytes(bytes: number): string {
    if (bytes >= 1_073_741_824) return `${Math.round((bytes / 1_073_741_824) * 10) / 10} GB`;
    if (bytes >= 1_048_576) return `${Math.round(bytes / 1_048_576)} MB`;
    return `${bytes} B`;
  }

  async findById(id: number, locale: SupportedLocale = 'vi'): Promise<SubscriptionPlan> {
    const plan = await this.planRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(getMessages(locale).subscription.planNotFound);
    }
    return plan;
  }

  async findByCode(code: SubscriptionPlanEnum, locale: SupportedLocale = 'vi'): Promise<SubscriptionPlan> {
    const plan = await this.planRepository.findOne({ where: { code } });
    if (!plan) {
      throw new NotFoundException(getMessages(locale).subscription.planNotFound);
    }
    return plan;
  }

  async create(dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlan> {
    const plan = this.planRepository.create({
      ...dto,
      storageLimitBytes: String(dto.storageLimitBytes ?? 0),
    });
    return this.planRepository.save(plan);
  }

  async update(id: number, dto: UpdateSubscriptionPlanDto, locale: SupportedLocale = 'vi'): Promise<SubscriptionPlan> {
    const plan = await this.findById(id, locale);
    const updates: Partial<SubscriptionPlan> = { ...dto } as any;
    if (dto.storageLimitBytes !== undefined) {
      updates.storageLimitBytes = String(dto.storageLimitBytes);
    }
    Object.assign(plan, updates);
    plan.id = id;
    return this.planRepository.save(plan);
  }

  async remove(id: number, locale: SupportedLocale = 'vi'): Promise<void> {
    const plan = await this.findById(id, locale);
    await this.planRepository.remove(plan);
  }

  getMetadata() {
    return {
      codes: Object.values(SubscriptionPlanEnum),
      periodTypes: ['month', 'six_month', 'year', 'lifetime'],
    };
  }
}
