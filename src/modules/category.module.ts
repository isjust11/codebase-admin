import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryController } from '../controllers/category/category.controller';
import { CategoryTypeController } from '../controllers/category/category-type.controller';
import { PublicCategoryController } from '../controllers/category/public-category.controller';
import { CategoryService } from '../services/category.service';
import { CategoryTypeService } from '../services/category-type.service';
import { Category } from '../entities/category.entity';
import { CategoryType } from '../entities/category-type.entity';
import { RoleService } from '../services/role.service';
import { Role } from '../entities/role.entity';
import { Feature } from '../entities/feature.entity';
import { Permission } from '../entities/permission.entity';
import { CategoryTypeSyncController } from 'src/controllers/category/category-type-sync.controller';
import { CategoryTypeSyncService } from 'src/services/category-type-sync.service';
import { AuthModule } from './auth.module';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Category, CategoryType, Role, Feature, Permission])],
  controllers: [CategoryController, CategoryTypeController, CategoryTypeSyncController, PublicCategoryController],
  providers: [CategoryService, CategoryTypeService, RoleService, CategoryTypeSyncService],
  exports: [CategoryService, CategoryTypeService, CategoryTypeSyncService],
})
export class CategoryModule {} 