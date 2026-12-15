'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ImagePlus,
  Loader2,
  Music,
  Pause,
  Play,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { QrCardModal } from '@/components/qr/QrCardModal';
import { FIXED_SIGNATURE, MAX_PHOTOS, MUSIC_TRACKS } from '@/lib/constants';
import { generateShortSlug, sanitizeSlug } from '@/lib/slug';
import type { CardPhotoInput, ChristmasCard, MusicTrackId } from '@/lib/types';

interface CardFormProps {
  mode: 'create' | 'edit';
  initialCard?: ChristmasCard;
  supabaseReady: boolean;
}

async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= 900 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const targetW = Math.round(img.width * scale);
      const targetH = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
              type: 'image/jpeg',
            })
          );
        },
        'image/jpeg',
        0.84
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function CardForm({ mode, initialCard, supabaseReady }: CardFormProps) {
  const router = useRouter();

  const [recipientName, setRecipientName] = useState(
    initialCard?.recipient_name ?? ''
  );
  const [slug, setSlug] = useState(initialCard?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [title, setTitle] = useState(
    initialCard?.title ?? '¡Feliz Navidad!'
  );
  const [message, setMessage] = useState(initialCard?.message ?? '');
  const [musicTrack, setMusicTrack] = useState<MusicTrackId>(
    initialCard?.music_track ?? 'noche-de-paz'
  );
  const [isPublished, setIsPublished] = useState(
    initialCard?.is_published ?? true
  );
  const [photos, setPhotos] = useState<CardPhotoInput[]>(
    initialCard?.photos.map((photo, index) => ({
      storage_path: photo.storage_path,
      public_url: photo.public_url,
      caption: photo.caption ?? '',
      sort_order: index,
    })) ?? []
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewPlayingId, setPreviewPlayingId] = useState<MusicTrackId | null>(null);
  const [savedQrTarget, setSavedQrTarget] = useState<{
    recipient_name: string;
    slug: string;
  } | null>(null);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = previewAudioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const handleRecipientChange = (value: string) => {
    setRecipientName(value);
    if (!slugTouched) {
      setSlug(value.trim() ? generateShortSlug(value) : '');
    }
  };

  const handleRegenerateSlug = () => {
    setSlugTouched(true);
    setSlug(generateShortSlug(recipientName || 'tarjeta'));
  };

  const handleTogglePreviewTrack = (trackId: MusicTrackId, src: string) => {
    const audio = previewAudioRef.current;
    if (!audio) return;

    if (previewPlayingId === trackId) {
      audio.pause();
      setPreviewPlayingId(null);
      return;
    }

    audio.src = src;
    audio.volume = 0.55;
    audio
      .play()
      .then(() => setPreviewPlayingId(trackId))
      .catch(() => setPreviewPlayingId(null));
  };

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setError(`Ya alcanzaste el máximo de ${MAX_PHOTOS} fotos.`);
      return;
    }

    const batch = files.slice(0, remainingSlots);
    setUploading(true);
    setError('');

    try {
      const uploadedList: CardPhotoInput[] = [];
      for (const rawFile of batch) {
        const processed = await compressImageIfNeeded(rawFile);
        const formData = new FormData();
        formData.append('file', processed);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });

        const data = (await res.json()) as {
          storage_path?: string;
          public_url?: string;
          error?: string;
        };

        if (!res.ok || !data.storage_path || !data.public_url) {
          throw new Error(data.error || 'Error al subir una de las fotos.');
        }

        uploadedList.push({
          storage_path: data.storage_path,
          public_url: data.public_url,
          caption: '',
          sort_order: photos.length + uploadedList.length,
        });
      }

      setPhotos((prev) => [...prev, ...uploadedList]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudieron subir las fotos.'
      );
    } finally {
      setUploading(false);
    }
  };

  const movePhoto = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((item, idx) => ({ ...item, sort_order: idx }));
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, sort_order: idx }))
    );
  };

  const updateCaption = (index: number, caption: string) => {
    setPhotos((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, caption } : item))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!supabaseReady) {
      setError('Conecta primero Supabase en .env.local para guardar tarjetas.');
      return;
    }

    setSaving(true);
    try {
      const finalSlug = sanitizeSlug(slug) || generateShortSlug(recipientName);
      const endpoint =
        mode === 'create'
          ? '/api/admin/cards'
          : `/api/admin/cards/${initialCard?.id}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient_name: recipientName.trim(),
          slug: finalSlug,
          title: title.trim(),
          message: message.trim(),
          music_track: musicTrack,
          is_published: isPublished,
          photos: photos.map((p, idx) => ({ ...p, sort_order: idx })),
        }),
      });

      const data = (await res.json()) as { card?: ChristmasCard; error?: string };
      if (!res.ok || !data.card) {
        setError(data.error || 'No se pudo guardar la tarjeta.');
        return;
      }

      setSavedQrTarget({
        recipient_name: data.card.recipient_name,
        slug: data.card.slug,
      });
      router.refresh();
    } catch {
      setError('Error de red al guardar la tarjeta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <audio
        ref={previewAudioRef}
        onEnded={() => setPreviewPlayingId(null)}
      />

      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al dashboard
          </Link>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-[#FDF8F0]">
            {mode === 'create' ? 'Crear Tarjeta Navideña' : 'Editar Tarjeta'}
          </h1>
        </div>
      </div>

      {!supabaseReady && (
        <div className="rounded-xl border border-amber-400/45 bg-amber-500/15 p-4 text-sm text-amber-100">
          Supabase aún no está conectado. Completa tus variables de entorno para poder subir fotos y guardar tarjetas.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-[#D4AF37]/35 bg-[#0F223B]/85 p-5 shadow-xl sm:p-7">
          <h2 className="font-serif text-xl font-semibold text-[#FDF8F0]">
            1. Datos de la dedicatoria
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                Nombre del familiar *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => handleRecipientChange(e.target.value)}
                placeholder="Ej. Tía María"
                className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#0B192C] px-4 py-2.5 text-sm text-[#FDF8F0] placeholder:text-[#FDF8F0]/35 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                Enlace corto (con código privado) *
              </label>
              <div className="flex gap-2">
                <div className="flex flex-1 items-center rounded-xl border border-[#D4AF37]/30 bg-[#0B192C] px-3">
                  <span className="text-xs text-[#FDF8F0]/45">/t/</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(sanitizeSlug(e.target.value));
                    }}
                    placeholder="tia-maria-4k9x"
                    className="w-full bg-transparent py-2.5 pl-1 text-sm text-[#FDF8F0] placeholder:text-[#FDF8F0]/35 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRegenerateSlug}
                  title="Generar nuevo código corto"
                  className="inline-flex items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#0B192C] px-3 text-[#D4AF37] transition hover:bg-[#D4AF37]/15"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Encabezado de la carta *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="¡Feliz Navidad!"
              className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#0B192C] px-4 py-2.5 text-sm text-[#FDF8F0] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Mensaje navideño *
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe aquí tu mensaje especial para este familiar..."
              className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#0B192C] px-4 py-3 text-sm leading-relaxed text-[#FDF8F0] placeholder:text-[#FDF8F0]/35 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#0B192C]/65 px-4 py-3 text-xs text-[#FDF8F0]/80 sm:flex-row sm:items-center sm:justify-between">
            <div>
              Firma fija incluida al pie:{' '}
              <strong className="text-[#D4AF37]">{FIXED_SIGNATURE}</strong>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#B91C1C]"
              />
              <span>Tarjeta publicada (visible al escanear el QR)</span>
            </label>
          </div>
        </section>

        {/* Selector de las 3 pistas navideñas */}
        <section className="rounded-2xl border border-[#D4AF37]/35 bg-[#0F223B]/85 p-5 shadow-xl sm:p-7">
          <div className="flex items-center gap-2">
            <Music className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-serif text-xl font-semibold text-[#FDF8F0]">
              2. Música navideña de fondo
            </h2>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {MUSIC_TRACKS.map((track) => {
              const selected = musicTrack === track.id;
              const isPreviewing = previewPlayingId === track.id;

              return (
                <div
                  key={track.id}
                  onClick={() => setMusicTrack(track.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition ${
                    selected
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 shadow-md'
                      : 'border-[#D4AF37]/25 bg-[#0B192C]/65 hover:border-[#D4AF37]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#FDF8F0]">
                        {track.name}
                      </p>
                      <p className="mt-1 text-xs text-[#FDF8F0]/65">
                        {track.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTogglePreviewTrack(track.id, track.src);
                      }}
                      aria-label={`Escuchar ${track.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B91C1C] text-[#FDF8F0] transition hover:bg-[#991B1B]"
                    >
                      {isPreviewing ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 ml-0.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Fotos Polaroid flexibles (0 a 5) */}
        <section className="rounded-2xl border border-[#D4AF37]/35 bg-[#0F223B]/85 p-5 shadow-xl sm:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#FDF8F0]">
                3. Fotos Polaroid con frase ({photos.length} / {MAX_PHOTOS})
              </h2>
              <p className="mt-0.5 text-xs text-[#FDF8F0]/70">
                Recomendado: 3 a 5 fotos (flexible: puedes dejar 0 o hasta 5 fotos).
              </p>
            </div>

            <label
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#0B192C] px-4 py-2.5 text-xs font-semibold text-[#FDF8F0] transition hover:bg-[#D4AF37]/15 ${
                photos.length >= MAX_PHOTOS || uploading || !supabaseReady
                  ? 'pointer-events-none opacity-50'
                  : ''
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                  Subiendo...
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4 text-[#D4AF37]" />
                  Agregar fotos
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFilesSelected}
                disabled={photos.length >= MAX_PHOTOS || uploading || !supabaseReady}
                className="hidden"
              />
            </label>
          </div>

          {photos.length > 0 && (
            <div className="mt-5 space-y-3">
              {photos.map((photo, index) => (
                <div
                  key={`${photo.storage_path}-${index}`}
                  className="flex flex-col gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#0B192C]/80 p-3 sm:flex-row sm:items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.public_url}
                    alt={`Foto ${index + 1}`}
                    className="h-24 w-24 shrink-0 rounded-lg object-cover border border-[#FDF8F0]/20"
                  />

                  <div className="flex-1">
                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#D4AF37]">
                      Pie de foto Polaroid #{index + 1} (breve frase)
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={photo.caption}
                      onChange={(e) => updateCaption(index, e.target.value)}
                      placeholder="Ej. Navidad juntos en casa, diciembre 2025"
                      className="w-full rounded-lg border border-[#D4AF37]/25 bg-[#0F223B] px-3 py-2 text-sm text-[#FDF8F0] placeholder:text-[#FDF8F0]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => movePhoto(index, -1)}
                      disabled={index === 0}
                      aria-label="Mover arriba"
                      className="rounded-lg border border-[#D4AF37]/30 p-2 text-[#FDF8F0] hover:bg-[#FDF8F0]/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhoto(index, 1)}
                      disabled={index === photos.length - 1}
                      aria-label="Mover abajo"
                      className="rounded-lg border border-[#D4AF37]/30 p-2 text-[#FDF8F0] hover:bg-[#FDF8F0]/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label="Eliminar foto"
                      className="rounded-lg border border-red-400/30 p-2 text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {error && (
          <div className="rounded-xl border border-[#B91C1C]/60 bg-[#B91C1C]/20 p-4 text-sm text-[#FECACA]">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-xl border border-[#D4AF37]/35 px-5 py-3 text-sm font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/10"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving || uploading || !supabaseReady}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-6 py-3 text-sm font-semibold text-[#FDF8F0] shadow-lg transition hover:bg-[#991B1B] disabled:opacity-55"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-[#D4AF37]" />
                {mode === 'create' ? 'Publicar y generar QR' : 'Guardar cambios'}
              </>
            )}
          </button>
        </div>
      </form>

      <QrCardModal
        isOpen={Boolean(savedQrTarget)}
        onClose={() => {
          setSavedQrTarget(null);
          router.push('/admin');
        }}
        recipientName={savedQrTarget?.recipient_name ?? ''}
        slug={savedQrTarget?.slug ?? ''}
        titleBanner={
          mode === 'create'
            ? '¡Tarjeta publicada! Descarga tu QR'
            : '¡Cambios guardados! Descarga tu QR'
        }
      />
    </div>
  );
}
