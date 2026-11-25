export class MusicLibraryTrackDto {
  slug: string;
  name: string;
  mood?: string | null;
  url?: string;
  filename?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
  isActive?: boolean;
  sortOrder?: number;
}
