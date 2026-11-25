import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Marketing config for pricing cards: feature bullets (VI/EN) + popular highlight.
 */
export class AddSubscriptionPlanMarketingConfig1763640000000 implements MigrationInterface {
  name = 'AddSubscriptionPlanMarketingConfig1763640000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const cols: Array<{ Field: string }> = await queryRunner.query(`SHOW COLUMNS FROM \`subscription_plans\``);
    const names = new Set(cols.map((c) => c.Field));

    if (!names.has('features')) {
      await queryRunner.query(`ALTER TABLE \`subscription_plans\` ADD COLUMN \`features\` text NULL`);
    }
    if (!names.has('featuresEn')) {
      await queryRunner.query(`ALTER TABLE \`subscription_plans\` ADD COLUMN \`featuresEn\` text NULL`);
    }
    if (!names.has('isPopular')) {
      await queryRunner.query(
        `ALTER TABLE \`subscription_plans\` ADD COLUMN \`isPopular\` tinyint NOT NULL DEFAULT 0`,
      );
    }

    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        features = 'Mẫu cơ bản\n1 sự kiện đang hoạt động\nRSVP & lời chúc\nLink gửi Zalo / Messenger',
        featuresEn = 'Basic templates\n1 active event\nRSVP & wishes\nShare via Zalo / Messenger',
        isPopular = 0
      WHERE code = 'FREE' AND (features IS NULL OR features = '')
    `);

    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        features = 'Mẫu Premium\nNhạc & hiệu ứng nâng cao\nQuản lý khách không giới hạn\nHỗ trợ ưu tiên',
        featuresEn = 'Premium templates\nMusic & advanced effects\nUnlimited guest management\nPriority support',
        isPopular = 0
      WHERE code = 'PRO_MONTHLY' AND (features IS NULL OR features = '')
    `);

    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        features = 'Tất cả quyền lợi Pro\nNhiều sự kiện song song\nƯu đãi gia hạn\nHỗ trợ nhanh',
        featuresEn = 'All Pro benefits\nMultiple concurrent events\nRenewal discount\nFaster support',
        isPopular = 1
      WHERE code = 'PRO_YEAR' AND (features IS NULL OR features = '')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const cols: Array<{ Field: string }> = await queryRunner.query(`SHOW COLUMNS FROM \`subscription_plans\``);
    const names = new Set(cols.map((c) => c.Field));
    if (names.has('isPopular')) {
      await queryRunner.query(`ALTER TABLE \`subscription_plans\` DROP COLUMN \`isPopular\``);
    }
    if (names.has('featuresEn')) {
      await queryRunner.query(`ALTER TABLE \`subscription_plans\` DROP COLUMN \`featuresEn\``);
    }
    if (names.has('features')) {
      await queryRunner.query(`ALTER TABLE \`subscription_plans\` DROP COLUMN \`features\``);
    }
  }
}
