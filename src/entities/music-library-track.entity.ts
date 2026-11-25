import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('music_library_tracks')
export class MusicLibraryTrack {
  @PrimaryGeneratedColumn()
  id: number;

  /** URL-safe id used by landing catalog (`warm-melody`, …). */
  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  mood?: string | null;

  /** Absolute public audio URL (CDN / S3). */
  @Column({ type: 'varchar', length: 1024 })
  url: string;

  /** Optional S3 key under `system/music/…` when uploaded via admin. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  filename?: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  mimeType?: string | null;

  @Column({ type: 'int', nullable: true })
  fileSize?: number | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
