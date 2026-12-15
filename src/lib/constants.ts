import type { ChristmasCard, MusicTrackId, MusicTrackOption } from './types';

export const FIXED_SIGNATURE = 'De parte de André, Sindie y Nala';

export const MAX_PHOTOS = 5;

export const PALETTE = {
  midnight: '#0B192C',
  parchment: '#FDF8F0',
  charcoal: '#1E2421',
  crimson: '#B91C1C',
  gold: '#D4AF37',
} as const;

export const MUSIC_TRACKS: MusicTrackOption[] = [
  {
    id: 'noche-de-paz',
    name: 'Noche de Paz',
    subtitle: 'Melodía suave y serena tipo caja de música',
    src: '/audio/noche-de-paz.wav',
  },
  {
    id: 'jingle-bells',
    name: 'Jingle Bells',
    subtitle: 'Clásico navideño alegre y luminoso',
    src: '/audio/jingle-bells.wav',
  },
  {
    id: 'feliz-navidad',
    name: 'We Wish You a Merry Christmas',
    subtitle: 'Melodía festiva cálida para celebrar en familia',
    src: '/audio/feliz-navidad.wav',
  },
];

export function getMusicTrack(trackId?: string | null): MusicTrackOption {
  const found = MUSIC_TRACKS.find((track) => track.id === trackId);
  return found ?? MUSIC_TRACKS[0];
}

export function isValidMusicTrackId(value: string): value is MusicTrackId {
  return MUSIC_TRACKS.some((track) => track.id === value);
}

export const DEMO_CARD: ChristmasCard = {
  id: 'demo-card',
  slug: 'demo',
  recipient_name: 'Familia Querida',
  title: '¡Feliz Navidad y Próspero Año Nuevo!',
  message:
    'Que esta Nochebuena llene su hogar de abrazos sinceros, risas alrededor de la mesa y paz en el corazón.\n\nGracias por cada momento compartido durante este año, por el cariño incondicional y por ser nuestro refugio más bonito. Les deseamos salud, alegría y muchos recuerdos inolvidables juntos.',
  music_track: 'noche-de-paz',
  is_published: true,
  created_at: '2026-12-15T12:00:00.000Z',
  updated_at: '2026-12-15T12:00:00.000Z',
  photos: [
    {
      id: 'demo-1',
      storage_path: 'demo/foto-1.svg',
      public_url: '/demo/foto-1.svg',
      caption: 'La magia de encender las luces del árbol juntos',
      sort_order: 0,
    },
    {
      id: 'demo-2',
      storage_path: 'demo/foto-2.svg',
      public_url: '/demo/foto-2.svg',
      caption: 'Chocolate caliente y charlas que abrigan el alma',
      sort_order: 1,
    },
    {
      id: 'demo-3',
      storage_path: 'demo/foto-3.svg',
      public_url: '/demo/foto-3.svg',
      caption: 'Nuestros mejores deseos bajo las estrellas de diciembre',
      sort_order: 2,
    },
  ],
};
