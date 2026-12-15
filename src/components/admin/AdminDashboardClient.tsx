'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Database,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Music,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import { QrCardModal, buildPublicCardUrl } from '@/components/qr/QrCardModal';
import { DEMO_CARD, FIXED_SIGNATURE, getMusicTrack } from '@/lib/constants';
import type { ChristmasCard } from '@/lib/types';

interface AdminDashboardClientProps {
  initialCards: ChristmasCard[];
  supabaseReady: boolean;
  loadError?: string;
}

export function AdminDashboardClient({
  initialCards,
  supabaseReady,
  loadError,
}: AdminDashboardClientProps) {
  const [cards, setCards] = useState<ChristmasCard[]>(initialCards);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [qrTarget, setQrTarget] = useState<{
    recipient_name: string;
    slug: string;
  } | null>(null);

  const filteredCards = cards.filter((card) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      card.recipient_name.toLowerCase().includes(q) ||
      card.slug.toLowerCase().includes(q) ||
      card.title.toLowerCase().includes(q)
    );
  });

  const handleCopyUrl = async (card: ChristmasCard) => {
    const url = buildPublicCardUrl(card.slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Silencioso
    }
  };

  const handleDelete = async (card: ChristmasCard) => {
    const confirmed = window.confirm(
      `¿Eliminar la tarjeta de "${card.recipient_name}"? También se borrarán sus fotos guardadas.`
    );
    if (!confirmed) return;

    setDeletingId(card.id);
    try {
      const res = await fetch(`/api/admin/cards/${card.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        window.alert(err.error || 'No se pudo eliminar la tarjeta.');
        return;
      }
      setCards((prev) => prev.filter((item) => item.id !== card.id));
    } finally {
      setDeletingId(null);
    }
  };

  if (!supabaseReady) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#0F223B]/90 p-6 shadow-xl sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
              <Database className="h-6 w-6" />
            </span>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                Listo para conectar
              </span>
              <h1 className="mt-1 font-serif text-2xl font-bold text-[#FDF8F0]">
                Conecta tu proyecto gratuito de Supabase
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#FDF8F0]/80">
                La aplicación ya está preparada. Solo falta crear tu proyecto en Supabase y pegar las claves en <code className="rounded bg-[#0B192C] px-1.5 py-0.5 text-[#D4AF37]">.env.local</code> (y luego en Vercel):
              </p>

              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[#FDF8F0]/85">
                <li>
                  Crea un proyecto gratuito en Supabase y ejecuta el script{' '}
                  <code className="rounded bg-[#0B192C] px-1.5 py-0.5 text-[#D4AF37]">
                    supabase/schema.sql
                  </code>{' '}
                  en el <strong>SQL Editor</strong>.
                </li>
                <li>
                  Copia{' '}
                  <code className="rounded bg-[#0B192C] px-1.5 py-0.5 text-[#D4AF37]">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{' '}
                  y tu clave secreta{' '}
                  <code className="rounded bg-[#0B192C] px-1.5 py-0.5 text-[#D4AF37]">
                    SUPABASE_SECRET_KEY
                  </code>{' '}
                  (<code className="text-[#D4AF37]/90">sb_secret_...</code>, o la legacy{' '}
                  <code className="text-[#D4AF37]/90">SUPABASE_SERVICE_ROLE_KEY</code>) desde{' '}
                  <strong>Project Settings → API Keys</strong>.
                </li>
                <li>
                  Reinicia el servidor local o redespliega en Vercel.
                </li>
              </ol>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setQrTarget({
                      recipient_name: DEMO_CARD.recipient_name,
                      slug: DEMO_CARD.slug,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2.5 text-sm font-semibold text-[#FDF8F0] transition hover:bg-[#991B1B]"
                >
                  <QrCode className="h-4 w-4 text-[#D4AF37]" />
                  Probar PDF con QR (Demo)
                </button>
                <Link
                  href="/t/demo"
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/45 px-4 py-2.5 text-sm font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/10"
                >
                  <ExternalLink className="h-4 w-4 text-[#D4AF37]" />
                  Abrir tarjeta demo
                </Link>
              </div>
            </div>
          </div>
        </div>

        <QrCardModal
          isOpen={Boolean(qrTarget)}
          onClose={() => setQrTarget(null)}
          recipientName={qrTarget?.recipient_name ?? ''}
          slug={qrTarget?.slug ?? 'demo'}
        />
      </div>
    );
  }

  const publishedCount = cards.filter((c) => c.is_published).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#FDF8F0]">
            Tus Tarjetas Navideñas
          </h1>
          <p className="mt-1 text-sm text-[#FDF8F0]/70">
            Firma automática en todas las tarjetas:{' '}
            <span className="font-medium text-[#D4AF37]">{FIXED_SIGNATURE}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0F223B]/80 px-3.5 py-2">
            <span className="text-[#FDF8F0]/65">Total:</span>{' '}
            <strong className="text-[#FDF8F0]">{cards.length}</strong>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0F223B]/80 px-3.5 py-2">
            <span className="text-[#FDF8F0]/65">Publicadas:</span>{' '}
            <strong className="text-emerald-300">{publishedCount}</strong>
          </div>
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-[#B91C1C]/60 bg-[#B91C1C]/20 p-4 text-sm text-[#FECACA]">
          {loadError}
        </div>
      )}

      {/* Buscador */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FDF8F0]/45" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre del familiar o código de enlace..."
          className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#0F223B]/85 py-3 pl-10 pr-4 text-sm text-[#FDF8F0] placeholder:text-[#FDF8F0]/40 focus:border-[#D4AF37] focus:outline-none"
        />
      </div>

      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF37]/35 bg-[#0F223B]/55 p-10 text-center">
          <p className="font-serif text-xl text-[#FDF8F0]">
            {cards.length === 0
              ? 'Aún no has creado tarjetas navideñas'
              : 'Ninguna tarjeta coincide con tu búsqueda'}
          </p>
          <p className="mt-2 text-sm text-[#FDF8F0]/65">
            {cards.length === 0
              ? 'Crea la primera tarjeta para un familiar y descarga su tarjetita QR en PDF.'
              : 'Prueba con otro nombre o borra el filtro.'}
          </p>
          {cards.length === 0 && (
            <Link
              href="/admin/nueva"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-[#FDF8F0] transition hover:bg-[#991B1B]"
            >
              <Plus className="h-4 w-4 text-[#D4AF37]" />
              Crear primera tarjeta
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCards.map((card) => {
            const track = getMusicTrack(card.music_track);
            return (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/35 bg-[#0F223B]/85 p-5 shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-serif text-xl font-bold text-[#FDF8F0]">
                          {card.recipient_name}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            card.is_published
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                              : 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
                          }`}
                        >
                          {card.is_published ? 'Publicada' : 'Borrador'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#D4AF37]/90">
                        /t/{card.slug}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-[#FDF8F0]/75">
                    {card.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#FDF8F0]/65">
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {card.photos.length}{' '}
                      {card.photos.length === 1 ? 'foto' : 'fotos'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Music className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {track.name}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/20 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setQrTarget({
                        recipient_name: card.recipient_name,
                        slug: card.slug,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-[#FDF8F0] transition hover:bg-[#991B1B]"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Tarjetita PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyUrl(card)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#FDF8F0]/5 px-2.5 py-1.5 text-xs font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/15"
                  >
                    {copiedId === card.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Copiar URL
                      </>
                    )}
                  </button>

                  <a
                    href={`/t/${card.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/35 bg-[#FDF8F0]/5 px-2.5 py-1.5 text-xs font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/15"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Ver
                  </a>

                  <Link
                    href={`/admin/${card.id}/editar`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/35 bg-[#FDF8F0]/5 px-2.5 py-1.5 text-xs font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/15"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Editar
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(card)}
                    disabled={deletingId === card.id}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-400/25 px-2.5 py-1.5 text-xs text-red-300 transition hover:bg-red-500/15 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <QrCardModal
        isOpen={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
        recipientName={qrTarget?.recipient_name ?? ''}
        slug={qrTarget?.slug ?? ''}
      />
    </div>
  );
}
