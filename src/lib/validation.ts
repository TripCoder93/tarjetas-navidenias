import { MAX_PHOTOS, isValidMusicTrackId } from '@/lib/constants';
import { generateShortSlug, sanitizeSlug } from '@/lib/slug';
import type { CardFormPayload, CardPhotoInput } from '@/lib/types';

export function validateCardPayload(raw: unknown): {
  data?: CardFormPayload;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Datos inválidos.' };
  }

  const body = raw as Record<string, unknown>;
  const recipient_name =
    typeof body.recipient_name === 'string' ? body.recipient_name.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const rawSlug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const musicRaw = typeof body.music_track === 'string' ? body.music_track : 'noche-de-paz';
  const is_published = typeof body.is_published === 'boolean' ? body.is_published : true;

  if (!recipient_name) {
    return { error: 'El nombre del familiar es obligatorio.' };
  }
  if (!title) {
    return { error: 'El título de la tarjeta es obligatorio.' };
  }
  if (!message) {
    return { error: 'La dedicatoria no puede estar vacía.' };
  }

  const slug = sanitizeSlug(rawSlug) || generateShortSlug(recipient_name);
  if (slug.length < 3) {
    return { error: 'El código de enlace (slug) debe tener al menos 3 caracteres.' };
  }

  const music_track = isValidMusicTrackId(musicRaw) ? musicRaw : 'noche-de-paz';

  const rawPhotos = Array.isArray(body.photos) ? body.photos : [];
  if (rawPhotos.length > MAX_PHOTOS) {
    return { error: `Puedes incluir como máximo ${MAX_PHOTOS} fotos por tarjeta.` };
  }

  const photos: CardPhotoInput[] = [];
  for (let i = 0; i < rawPhotos.length; i++) {
    const item = rawPhotos[i] as Record<string, unknown>;
    const storage_path = typeof item.storage_path === 'string' ? item.storage_path.trim() : '';
    const public_url = typeof item.public_url === 'string' ? item.public_url.trim() : '';
    const caption = typeof item.caption === 'string' ? item.caption.slice(0, 140) : '';

    if (!storage_path || !public_url) {
      return { error: 'Una de las fotos no tiene una ruta válida.' };
    }

    photos.push({
      storage_path,
      public_url,
      caption,
      sort_order: i,
    });
  }

  return {
    data: {
      recipient_name,
      slug,
      title,
      message,
      music_track,
      is_published,
      photos,
    },
  };
}
