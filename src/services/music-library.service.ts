import { BadRequestException, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginatedResponse, PaginationParams } from 'src/dtos/filter.dto';
import { MusicLibraryTrackDto } from 'src/dtos/music-library.dto';
import { MusicLibraryTrack } from 'src/entities/music-library-track.entity';
import { User } from 'src/entities/user.entity';
import { MediaService } from './media.service';

const DEFAULT_TRACKS: MusicLibraryTrackDto[] = [
  {
    slug: 'warm-melody',
    name: 'Giai điệu ấm áp',
    mood: 'Dịu dàng · piano',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    sortOrder: 1,
  },
  {
    slug: 'soft-evening',
    name: 'Chiều êm đềm',
    mood: 'Lãng mạn · chậm',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    sortOrder: 2,
  },
  {
    slug: 'garden-waltz',
    name: 'Vườn nhà mình',
    mood: 'Nhẹ nhàng · cổ điển',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    sortOrder: 3,
  },
  {
    slug: 'golden-hour',
    name: 'Giờ vàng',
    mood: 'Ấm áp · vui',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    sortOrder: 4,
  },
  {
    slug: 'quiet-promise',
    name: 'Lời hứa thầm',
    mood: 'Tối giản · sâu lắng',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3',
    sortOrder: 5,
  },
  {
    slug: 'together',
    name: 'Bên nhau',
    mood: 'Tươi sáng · hạnh phúc',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-17.mp3',
    sortOrder: 6,
  },
];

@Injectable()
export class MusicLibraryService implements OnModuleInit {
  private readonly logger = new Logger(MusicLibraryService.name);

  constructor(
    @InjectRepository(MusicLibraryTrack)
    private readonly tracks: Repository<MusicLibraryTrack>,
    private readonly mediaService: MediaService,
  ) {}

  async onModuleInit() {
    try {
      for (const item of DEFAULT_TRACKS) {
        const existing = await this.tracks.findOne({ where: { slug: item.slug } });
        if (!existing) {
          await this.tracks.save(this.tracks.create(this.normalize(item, { requireUrl: true })));
        }
      }
    } catch (error) {
      this.logger.warn(`Không nạp được thư viện nhạc: ${error instanceof Error ? error.message : error}`);
    }
  }

  async findAllWithPagination(params: PaginationParams): Promise<PaginatedResponse<MusicLibraryTrack>> {
    const { page = 1, size = 10, search = '' } = params;
    const skip = (page - 1) * size;
    const query = this.tracks.createQueryBuilder('track');
    if (search) {
      query.where(
        'track.name LIKE :search OR track.slug LIKE :search OR track.mood LIKE :search',
        { search: `%${search}%` },
      );
    }
    const [data, total] = await query
      .skip(skip)
      .take(size)
      .orderBy('track.sortOrder', 'ASC')
      .addOrderBy('track.id', 'ASC')
      .getManyAndCount();
    return { data, total, page, size, totalPages: Math.ceil(total / size) };
  }

  findActive(): Promise<MusicLibraryTrack[]> {
    return this.tracks.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
  }

  /** Public catalog shape expected by landing. */
  async findActiveCatalog(): Promise<Array<{ id: string; name: string; mood: string; url: string }>> {
    const rows = await this.findActive();
    return rows.map((row) => ({
      id: row.slug,
      name: row.name,
      mood: row.mood || '',
      url: row.url,
    }));
  }

  async findOne(id: number): Promise<MusicLibraryTrack> {
    const track = await this.tracks.findOne({ where: { id } });
    if (!track) throw new NotFoundException('Không tìm thấy bài nhạc');
    return track;
  }

  async create(dto: MusicLibraryTrackDto): Promise<MusicLibraryTrack> {
    const payload = this.normalize(dto, { requireUrl: true });
    const existing = await this.tracks.findOne({ where: { slug: payload.slug } });
    if (existing) throw new BadRequestException('Slug bài nhạc đã tồn tại');
    return this.tracks.save(this.tracks.create(payload));
  }

  async update(id: number, dto: MusicLibraryTrackDto): Promise<MusicLibraryTrack> {
    const current = await this.findOne(id);
    const payload = this.normalize(
      {
        ...current,
        ...dto,
        slug: dto.slug || current.slug,
        url: dto.url || current.url,
      },
      { requireUrl: true },
    );
    if (payload.slug !== current.slug) {
      const existing = await this.tracks.findOne({ where: { slug: payload.slug } });
      if (existing) throw new BadRequestException('Slug bài nhạc đã tồn tại');
    }
    await this.tracks.save({ ...current, ...payload, id });
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    // Keep S3 object if present — system keys are not covered by user-file delete helpers.
    await this.tracks.delete(id);
    return { success: true };
  }

  /**
   * Upload audio to `system/music/`, then create (or update by slug) a library track.
   */
  async uploadAndCreate(
    file: Express.Multer.File,
    uploader: User,
    meta: Partial<MusicLibraryTrackDto> = {},
  ): Promise<MusicLibraryTrack> {
    if (!file) throw new BadRequestException('Chưa chọn file nhạc');
    const media = await this.mediaService.uploadSystemAsset(file, 'music', uploader);
    const url = media.url || media.publicRelativePath || media.path;
    if (!url) throw new BadRequestException('Upload thành công nhưng không có URL công khai');

    const baseName = (file.originalname || 'track').replace(/\.[^.]+$/, '');
    const slug =
      meta.slug?.trim() ||
      baseName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) ||
      `track-${Date.now()}`;

    const dto: MusicLibraryTrackDto = {
      slug,
      name: meta.name?.trim() || baseName || slug,
      mood: meta.mood ?? '',
      url,
      filename: media.filename,
      mimeType: media.mimeType,
      fileSize: media.size,
      isActive: meta.isActive !== false,
      sortOrder: meta.sortOrder ?? 0,
    };

    const existing = await this.tracks.findOne({ where: { slug: dto.slug } });
    if (existing) {
      return this.update(existing.id, dto);
    }
    return this.create(dto);
  }

  private normalize(dto: MusicLibraryTrackDto, opts: { requireUrl: boolean }) {
    const slug = String(dto.slug || '')
      .trim()
      .toLowerCase();
    const name = String(dto.name || '').trim();
    const url = String(dto.url || '').trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new BadRequestException('Slug chỉ gồm chữ thường, số và dấu gạch ngang');
    }
    if (!name) throw new BadRequestException('Tên bài nhạc là bắt buộc');
    if (opts.requireUrl && !url) throw new BadRequestException('URL nhạc là bắt buộc');
    if (url && !/^https?:\/\//i.test(url) && !url.startsWith('/')) {
      throw new BadRequestException('URL nhạc không hợp lệ');
    }
    return {
      slug,
      name,
      mood: dto.mood?.trim() || '',
      url,
      filename: dto.filename || null,
      mimeType: dto.mimeType || null,
      fileSize: dto.fileSize != null && Number.isFinite(Number(dto.fileSize)) ? Number(dto.fileSize) : null,
      isActive: dto.isActive !== false,
      sortOrder: Number.isFinite(Number(dto.sortOrder)) ? Number(dto.sortOrder) : 0,
    };
  }
}
