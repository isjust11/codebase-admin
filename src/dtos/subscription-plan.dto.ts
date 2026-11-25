import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
} from 'class-validator';
import { SubscriptionPlanEnum } from 'src/enums/subscription-plan.enum';

export class CreateSubscriptionPlanDto {
  @IsEnum(SubscriptionPlanEnum)
  code: SubscriptionPlanEnum;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  nameEn: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  features?: string;

  @IsOptional()
  @IsString()
  featuresEn?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  storageLimitBytes?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ttsLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  convertLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shareLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  downloadLimitPerPeriod?: number;

  @IsOptional()
  @IsString()
  periodType?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @IsOptional()
  @IsBoolean()
  isLifetime?: boolean;

  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateSubscriptionPlanDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  nameEn?: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  features?: string;

  @IsOptional()
  @IsString()
  featuresEn?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  storageLimitBytes?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  ttsLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  convertLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shareLimitPerPeriod?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  downloadLimitPerPeriod?: number;

  @IsOptional()
  @IsString()
  periodType?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @IsOptional()
  @IsBoolean()
  isLifetime?: boolean;

  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
