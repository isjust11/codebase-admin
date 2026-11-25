import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Seeds TEMPLATE_TYPE category type + WEDDING / EVENT / BIRTHDAY / OTHER.
 * Codes match TemplateType enum so admin/landing can keep writing `type` as code.
 */
export class SeedTemplateTypeCategories1763632800000 implements MigrationInterface {
  name = 'SeedTemplateTypeCategories1763632800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO \`category_type\` (name, code, description, isActive, iconType, createdAt, updatedAt)
      SELECT 'Loại mẫu thiệp / sự kiện', 'TEMPLATE_TYPE', 'Danh mục loại thiệp và sự kiện', true, 'lucide', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      WHERE NOT EXISTS (SELECT 1 FROM \`category_type\` WHERE code = 'TEMPLATE_TYPE')
    `);

    await queryRunner.query(`
      INSERT INTO \`category\` (name, nameEN, code, description, categoryTypeId, sortOrder, isActive, allowEdit, iconType, createdAt, updatedAt)
      SELECT v.name, v.nameEN, v.code, v.description, ct.id, v.sortOrder, true, true, 'lucide', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      FROM \`category_type\` ct
      JOIN (
        SELECT 'Thiệp cưới' AS name, 'Wedding' AS nameEN, 'WEDDING' AS code, 'Mẫu thiệp cưới' AS description, 1 AS sortOrder
        UNION ALL SELECT 'Sự kiện', 'Event', 'EVENT', 'Mẫu thiệp sự kiện', 2
        UNION ALL SELECT 'Sinh nhật', 'Birthday', 'BIRTHDAY', 'Mẫu thiệp sinh nhật', 3
        UNION ALL SELECT 'Khác', 'Other', 'OTHER', 'Mẫu thiệp khác', 4
      ) v
      WHERE ct.code = 'TEMPLATE_TYPE'
        AND NOT EXISTS (
          SELECT 1 FROM \`category\` c
          WHERE c.code = v.code AND c.categoryTypeId = ct.id
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE c FROM \`category\` c
      INNER JOIN \`category_type\` ct ON ct.id = c.categoryTypeId
      WHERE ct.code = 'TEMPLATE_TYPE'
        AND c.code IN ('WEDDING', 'EVENT', 'BIRTHDAY', 'OTHER')
    `);
    await queryRunner.query(`
      DELETE FROM \`category_type\`
      WHERE code = 'TEMPLATE_TYPE'
        AND NOT EXISTS (SELECT 1 FROM \`category\` c WHERE c.categoryTypeId = category_type.id)
    `);
  }
}
