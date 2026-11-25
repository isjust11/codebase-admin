import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMusicLibrary1763625600000 implements MigrationInterface {
  name = 'AddMusicLibrary1763625600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`music_library_tracks\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`slug\` varchar(255) NOT NULL,
        \`name\` varchar(255) NOT NULL,
        \`mood\` varchar(255) NULL,
        \`url\` varchar(1024) NOT NULL,
        \`filename\` varchar(512) NULL,
        \`mimeType\` varchar(128) NULL,
        \`fileSize\` int NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`sortOrder\` int NOT NULL DEFAULT 0,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE INDEX \`IDX_music_library_tracks_slug\` (\`slug\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      INSERT INTO \`feature\` (label, link, icon, iconType, parentId, isActive, iconSize, featureTypeId, createdAt, updatedAt)
      SELECT 'Thư viện nhạc', '/manager/music-library', 'Music', 'lucide', NULL, true, 20, c.id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      FROM \`category\` c
      WHERE c.code = 'FEATURE_MENU'
        AND NOT EXISTS (SELECT 1 FROM \`feature\` f WHERE f.link = '/manager/music-library')
      LIMIT 1
    `);

    await queryRunner.query(`
      INSERT INTO \`role_features\` (roleId, featureId)
      SELECT r.id, f.id
      FROM \`role\` r
      JOIN \`feature\` f ON f.link = '/manager/music-library'
      WHERE r.code IN ('SUPPER_ADMIN', 'ADMIN')
        AND NOT EXISTS (
          SELECT 1 FROM \`role_features\` rf WHERE rf.roleId = r.id AND rf.featureId = f.id
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE rf FROM \`role_features\` rf
      JOIN \`feature\` f ON f.id = rf.featureId
      WHERE f.link = '/manager/music-library'
    `);
    await queryRunner.query(`DELETE FROM \`feature\` WHERE link = '/manager/music-library'`);
    await queryRunner.query(`DROP TABLE IF EXISTS \`music_library_tracks\``);
  }
}
