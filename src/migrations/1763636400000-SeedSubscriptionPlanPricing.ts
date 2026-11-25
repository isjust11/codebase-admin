import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Fills marketing fields for seeded EventLab plans (name, price, period, sort).
 * Safe to re-run: only updates rows that still have null price / placeholder names.
 */
export class SeedSubscriptionPlanPricing1763636400000 implements MigrationInterface {
  name = 'SeedSubscriptionPlanPricing1763636400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        name = 'Miễn phí',
        nameEn = 'Free',
        description = 'Bắt đầu tạo thiệp ngay — mẫu cơ bản, không cần thẻ.',
        descriptionEn = 'Start creating invites with basic templates — no card required.',
        price = 0,
        discountPrice = NULL,
        periodType = 'lifetime',
        isLifetime = 1,
        sortOrder = 1,
        storageLimitBytes = 104857600,
        shareLimitPerPeriod = 50,
        downloadLimitPerPeriod = 20
      WHERE code = 'FREE'
        AND (price IS NULL OR name IN ('Free', 'FREE') OR periodType = 'month')
    `);

    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        name = 'Pro Tháng',
        nameEn = 'Pro Monthly',
        description = 'Đủ dùng cho một mùa cưới — linh hoạt theo tháng.',
        descriptionEn = 'Flexible monthly plan for your wedding season.',
        price = 99000,
        discountPrice = NULL,
        periodType = 'month',
        isLifetime = 0,
        sortOrder = 2,
        storageLimitBytes = 5368709120,
        shareLimitPerPeriod = 0,
        downloadLimitPerPeriod = 0
      WHERE code = 'PRO_MONTHLY'
        AND (price IS NULL OR name LIKE 'EventLab Pro%' OR periodType <> 'month')
    `);

    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET
        name = 'Pro Năm',
        nameEn = 'Pro Year',
        description = 'Tiết kiệm hơn khi dùng cả năm cho nhiều sự kiện.',
        descriptionEn = 'Best value yearly plan for multiple events.',
        price = 799000,
        discountPrice = 599000,
        periodType = 'year',
        isLifetime = 0,
        sortOrder = 3,
        storageLimitBytes = 21474836480,
        shareLimitPerPeriod = 0,
        downloadLimitPerPeriod = 0
      WHERE code = 'PRO_YEAR'
        AND (price IS NULL OR name LIKE 'EventLab Pro%' OR periodType <> 'year')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE \`subscription_plans\`
      SET price = NULL, discountPrice = NULL
      WHERE code IN ('FREE', 'PRO_MONTHLY', 'PRO_YEAR')
    `);
  }
}
