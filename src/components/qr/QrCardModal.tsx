'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Sparkles, X } from 'lucide-react';
import { FIXED_SIGNATURE } from '@/lib/constants';
import { generateQrCardPdf } from '@/lib/pdf/generateQrCardPdf';

interface QrCardModalProps {
  recipientName: string;
  slug: string;
  isOpen: boolean;
  onClose: () => void;
  titleBanner?: string;
}

export function buildPublicCardUrl(slug: string): string {
  if (typeof window !== 'undefined') {
    const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
    const origin =
      envUrl && !envUrl.includes('localhost')
        ? envUrl
        : window.location.origin;
    return `${origin}/t/${slug}`;
  }
  const fallback =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') ||
    'http://localhost:3000';
  return `${fallback}/t/${slug}`;
}

export function QrCardModal({
  recipientName,
  slug,
  isOpen,
  onClose,
  titleBanner = 'Tarjetita Navideña para Imprimir',
}: QrCardModalProps) {
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const cardUrl = buildPublicCardUrl(slug);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    QRCode.toDataURL(cardUrl, {
      width: 520,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: { dark: '#0B192C', light: '#FDF8F0' },
    })
      .then((url) => {
        if (active) setQrPreviewUrl(url);
      })
      .catch(() => {
        if (active) setQrPreviewUrl('');
      });

    return () => {
      active = false;
    };
  }, [isOpen, cardUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await generateQrCardPdf({
        recipient_name: recipientName,
        slug,
        cardUrl,
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#D4AF37]/50 bg-[#0F223B] p-6 text-[#FDF8F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF8F0]/10 text-[#FDF8F0] transition hover:bg-[#FDF8F0]/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 pr-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
            Formato individual A6 (105 × 148 mm)
          </p>
          <h2 className="mt-1 font-serif text-xl font-bold text-[#FDF8F0]">
            {titleBanner}
          </h2>
        </div>

        {/* Vista previa fiel de la tarjetita individual A6 */}
        <div className="mx-auto aspect-[105/148] w-full max-w-[270px] rounded-xl border-2 border-[#D4AF37] bg-[#0B192C] p-3 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
          <div className="flex h-full flex-col items-center justify-between rounded-lg border border-[#D4AF37]/55 px-3 py-4 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B91C1C] px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#FDF8F0]">
              <Sparkles className="h-2.5 w-2.5 text-[#D4AF37]" />
              FELIZ NAVIDAD
            </span>

            <div>
              <p className="font-serif text-xs text-[#FDF8F0]/90">
                Escanea tu regalo navideño,
              </p>
              <p className="mt-0.5 font-serif text-lg font-bold text-[#D4AF37]">
                {recipientName}
              </p>
            </div>

            <div className="rounded-lg border-2 border-[#D4AF37] bg-[#FDF8F0] p-2 shadow-inner">
              {qrPreviewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={qrPreviewUrl}
                  alt={`QR para ${recipientName}`}
                  className="h-32 w-32 object-contain"
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center text-xs text-[#1E2421]/60">
                  Generando QR...
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] text-[#FDF8F0]/80">
                Apunta con la cámara de tu celular
              </p>
              <div className="mx-auto h-px w-16 bg-[#D4AF37]/50" />
              <p className="font-serif text-[11px] italic text-[#D4AF37]">
                {FIXED_SIGNATURE}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-semibold text-[#FDF8F0] shadow-lg transition hover:bg-[#991B1B] disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-[#D4AF37]" />
            {downloading ? 'Generando PDF...' : 'Descargar PDF para imprimir'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#FDF8F0]/10 px-3 py-2.5 text-xs font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/15"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Enlace copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#D4AF37]" />
                  Copiar enlace
                </>
              )}
            </button>

            <a
              href={`/t/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#FDF8F0]/10 px-3 py-2.5 text-xs font-medium text-[#FDF8F0] transition hover:bg-[#FDF8F0]/15"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D4AF37]" />
              Abrir tarjeta
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
