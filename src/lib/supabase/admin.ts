import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { MAX_PHOTOS, isValidMusicTrackId } from '@/lib/constants';
import type { CardFormPayload, CardPhoto, ChristmasCard } from '@/lib/types';

export const PHOTO_BUCKET = 'card-photos';

function getSupabaseServerKey(): string | undefined {
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (secretKey && !secretKey.includes('tu-secret-key')) {
    return secretKey;
  }
  const legacyKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (legacyKey && !legacyKey.includes('tu-service-role-key')) {
    return legacyKey;
  }
  return undefined;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serverKey = getSupabaseServerKey();
  if (!url || !serverKey) return false;
  if (url.includes('tu-proyecto.supabase.co')) {
    return false;
  }
  return url.startsWith('https://') || url.startsWith('http://');
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serverKey = getSupabaseServerKey();

  if (!url || !serverKey) {
    throw new Error(
      'Faltan las credenciales de Supabase (NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY o SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  return createClient(url, serverKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

interface RawCardRow {
  id: string;
  slug: string;
  recipient_name: string;
  title: string;
  message: string;
  music_track: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  card_photos?: RawPhotoRow[] | null;
}

interface RawPhotoRow {
  id: string;
  card_id: string;
  storage_path: string;
  public_url: string;
  caption: string | null;
  sort_order: number;
}

function mapCardRow(row: RawCardRow): ChristmasCard {
  const photos: CardPhoto[] = (row.card_photos ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((photo) => ({
      id: photo.id,
      card_id: photo.card_id,
      storage_path: photo.storage_path,
      public_url: photo.public_url,
      caption: photo.caption,
      sort_order: photo.sort_order,
    }));

  return {
    id: row.id,
    slug: row.slug,
    recipient_name: row.recipient_name,
    title: row.title,
    message: row.message,
    music_track: isValidMusicTrackId(row.music_track) ? row.music_track : 'noche-de-paz',
    is_published: row.is_published,
    created_at: row.created_at,
    updated_at: row.updated_at,
    photos,
  };
}

export async function listCards(): Promise<ChristmasCard[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('cards')
    .select('*, card_photos(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Error al listar tarjetas: ${error.message}`);
  }

  return (data as RawCardRow[]).map(mapCardRow);
}

export async function getCardById(id: string): Promise<ChristmasCard | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('cards')
    .select('*, card_photos(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`Error al obtener tarjeta: ${error.message}`);
  }

  return data ? mapCardRow(data as RawCardRow) : null;
}

export async function getPublishedCardBySlug(slug: string): Promise<ChristmasCard | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('cards')
    .select('*, card_photos(*)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw new Error(`Error al buscar tarjeta pública: ${error.message}`);
  }

  return data ? mapCardRow(data as RawCardRow) : null;
}

export async function createCard(payload: CardFormPayload): Promise<ChristmasCard> {
  const supabase = getSupabaseAdmin();
  const photos = payload.photos.slice(0, MAX_PHOTOS);

  const { data: insertedCard, error: cardError } = await supabase
    .from('cards')
    .insert({
      slug: payload.slug,
      recipient_name: payload.recipient_name,
      title: payload.title,
      message: payload.message,
      music_track: payload.music_track,
      is_published: payload.is_published,
    })
    .select('*')
    .single();

  if (cardError) {
    if (cardError.code === '23505') {
      throw new Error('Ese código de enlace (slug) ya está en uso. Prueba regenerarlo.');
    }
    throw new Error(`No se pudo crear la tarjeta: ${cardError.message}`);
  }

  if (photos.length > 0) {
    const photoRows = photos.map((photo, index) => ({
      card_id: insertedCard.id,
      storage_path: photo.storage_path,
      public_url: photo.public_url,
      caption: photo.caption.trim() || null,
      sort_order: index,
    }));

    const { error: photosError } = await supabase.from('card_photos').insert(photoRows);
    if (photosError) {
      await supabase.from('cards').delete().eq('id', insertedCard.id);
      throw new Error(`No se pudieron guardar las fotos: ${photosError.message}`);
    }
  }

  const created = await getCardById(insertedCard.id);
  if (!created) {
    throw new Error('Tarjeta creada pero no pudo recuperarse.');
  }
  return created;
}

export async function updateCard(id: string, payload: CardFormPayload): Promise<ChristmasCard> {
  const supabase = getSupabaseAdmin();
  const existing = await getCardById(id);
  if (!existing) {
    throw new Error('La tarjeta no existe.');
  }

  const nextPhotos = payload.photos.slice(0, MAX_PHOTOS);

  const { error: updateError } = await supabase
    .from('cards')
    .update({
      slug: payload.slug,
      recipient_name: payload.recipient_name,
      title: payload.title,
      message: payload.message,
      music_track: payload.music_track,
      is_published: payload.is_published,
    })
    .eq('id', id);

  if (updateError) {
    if (updateError.code === '23505') {
      throw new Error('Ese código de enlace (slug) ya pertenece a otra tarjeta.');
    }
    throw new Error(`No se pudo actualizar la tarjeta: ${updateError.message}`);
  }

  const keptPaths = new Set(nextPhotos.map((p) => p.storage_path));
  const removedPaths = existing.photos
    .map((p) => p.storage_path)
    .filter((path) => path && !keptPaths.has(path) && !path.startsWith('demo/'));

  const { error: deletePhotosError } = await supabase
    .from('card_photos')
    .delete()
    .eq('card_id', id);

  if (deletePhotosError) {
    throw new Error(`Error al actualizar las fotos: ${deletePhotosError.message}`);
  }

  if (nextPhotos.length > 0) {
    const photoRows = nextPhotos.map((photo, index) => ({
      card_id: id,
      storage_path: photo.storage_path,
      public_url: photo.public_url,
      caption: photo.caption.trim() || null,
      sort_order: index,
    }));

    const { error: insertPhotosError } = await supabase.from('card_photos').insert(photoRows);
    if (insertPhotosError) {
      throw new Error(`Error al guardar el nuevo orden de fotos: ${insertPhotosError.message}`);
    }
  }

  if (removedPaths.length > 0) {
    await deleteStorageFiles(removedPaths);
  }

  const updated = await getCardById(id);
  if (!updated) {
    throw new Error('No se pudo cargar la tarjeta actualizada.');
  }
  return updated;
}

export async function deleteCard(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const existing = await getCardById(id);
  if (!existing) return;

  const paths = existing.photos
    .map((p) => p.storage_path)
    .filter((path) => path && !path.startsWith('demo/'));

  const { error } = await supabase.from('cards').delete().eq('id', id);
  if (error) {
    throw new Error(`No se pudo eliminar la tarjeta: ${error.message}`);
  }

  if (paths.length > 0) {
    await deleteStorageFiles(paths);
  }
}

export async function uploadCardPhoto(
  fileBuffer: ArrayBuffer,
  contentType: string,
  extension: string
): Promise<{ storage_path: string; public_url: string }> {
  const supabase = getSupabaseAdmin();
  const randomId = crypto.randomUUID();
  const filePath = `cards/${Date.now()}-${randomId}.${extension}`;

  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(filePath, fileBuffer, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Error al subir foto a Supabase Storage: ${error.message}`);
  }

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(filePath);
  return {
    storage_path: filePath,
    public_url: data.publicUrl,
  };
}

export async function deleteStorageFiles(paths: string[]): Promise<void> {
  if (paths.length === 0 || !isSupabaseConfigured()) return;
  try {
    const supabase = getSupabaseAdmin();
    await supabase.storage.from(PHOTO_BUCKET).remove(paths);
  } catch {
    // No bloquear la operación principal si la limpieza en Storage falla
  }
}
