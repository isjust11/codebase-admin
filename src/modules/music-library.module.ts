import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MusicLibraryController } from 'src/controllers/music-library/music-library.controller';
import { PublicMusicLibraryController } from 'src/controllers/music-library/public-music-library.controller';
import { MusicLibraryTrack } from 'src/entities/music-library-track.entity';
import { MusicLibraryService } from 'src/services/music-library.service';
import { AuthModule } from './auth.module';
import { MediaModule } from './media.module';

@Module({
  imports: [AuthModule, MediaModule, TypeOrmModule.forFeature([MusicLibraryTrack])],
  providers: [MusicLibraryService],
  controllers: [MusicLibraryController, PublicMusicLibraryController],
  exports: [MusicLibraryService],
})
export class MusicLibraryModule {}
