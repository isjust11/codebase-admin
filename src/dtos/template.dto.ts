import { ValidateNested, IsString, IsOptional, IsBoolean, IsArray, IsEnum, IsObject, ValidateIf } from 'class-validator';
import { TemplateEditorMode } from '../enums/template-editor-mode.enum';


export class TemplateDto {
  @IsOptional()
  id?: number;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  /** Category code from TEMPLATE_TYPE (e.g. WEDDING); kept as free string so admin can add types. */
  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @IsOptional()
  @IsString()
  description?: string;



  @IsOptional()
  @IsObject()
  data?: Record<string, ConfigurableFieldDto | any>;

  @IsOptional()
  categoryId?: any;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;

  @IsOptional()
  createdBy?: any;


  @IsOptional()
  @IsObject()
  theme?: Record<string, any>;
}

export class TemplatePreviewDto {
  @IsOptional()
  @IsObject()
  sampleData?: Record<string, any>;

}

export class TemplateRejectDto {
  @IsOptional()
  @IsString()
  note?: string;
}

import { Type } from 'class-transformer';

export class TemplateConfigDto {
  @IsOptional() id?: number;
  @IsString() @IsOptional() display?: string;
  @IsString() @IsOptional() color?: string;
  @IsString() @IsOptional() font?: string;
  @IsString() @IsOptional() size?: string;
}

export class ConfigurableFieldDto {
  @IsOptional() id?: number;
  @IsString() type: string;
  @IsOptional() @IsString() labelVi?: string;
  @IsOptional() @IsString() labelEn?: string;
  @IsOptional() @IsString() placeHolder?: string;
  @IsOptional() @IsBoolean() required?: boolean;
  @IsOptional() @IsObject() itemSchema?: Record<string, any>;
  @IsOptional() defaul?: any;
  @IsOptional() value?: any;
  @IsObject() @IsOptional() @ValidateNested() @Type(() => TemplateConfigDto) config?: TemplateConfigDto;
}
