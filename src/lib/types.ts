export type MusicTrackId = 'noche-de-paz' | 'jingle-bells' | 'feliz-navidad';

export interface MusicTrackOption {
  id: MusicTrackId;
  name: string;
  subtitle: string;
  src: string;
}

export interface CardPhoto {
  id?: string;
  card_id?: string;
  storage_path: string;
  public_url: string;
  caption: string | null;
  sort_order: number;
}

export interface ChristmasCard {
  id: string;
  slug: string;
  recipient_name: string;
  title: string;
  message: string;
  music_track: MusicTrackId;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  photos: CardPhoto[];
}

export interface CardPhotoInput {
  storage_path: string;
  public_url: string;
  caption: string;
  sort_order: number;
}

export interface CardFormPayload {
  recipient_name: string;
  slug: string;
  title: string;
  message: string;
  music_track: MusicTrackId;
  is_published: boolean;
  photos: CardPhotoInput[];
}
