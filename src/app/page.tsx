import Link from 'next/link';
import { Lock, QrCode, Sparkles } from 'lucide-react';
import { ChristmasLights } from '@/components/card/ChristmasLights';
import { SnowfallCanvas } from '@/components/card/SnowfallCanvas';
import { FIXED_SIGNATURE } from '@/lib/constants';

export default function HomePage() {
  return (
    <div className="bg-midnight-glow relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-16">
      <SnowfallCanvas />
      <ChristmasLights />

      <main className="relative z-20 mx-auto max-w-xl text-center">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#0B192C]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37] backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5" />
          Nochebuena Elegante
        </div>

        <h1 className="font-serif text-4xl font-bold leading-tight text-[#FDF8F0] sm:text-5xl">
          Tarjetas Navideñas con Código QR
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[#FDF8F0]/80 sm:text-lg">
          Un regalo digital personalizado pensado para acompañar tus obsequios físicos con recuerdos, música y dedicatorias especiales.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/t/demo"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#B91C1C] px-7 py-3.5 text-sm font-semibold text-[#FDF8F0] shadow-[0_10px_28px_rgba(185,28,28,0.45)] transition hover:bg-[#991B1B] sm:w-auto"
          >
            <QrCode className="h-4 w-4 text-[#D4AF37]" />
            Ver tarjeta de ejemplo
          </Link>

          <Link
            href="/admin"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#FDF8F0]/10 px-6 py-3.5 text-sm font-medium text-[#FDF8F0] backdrop-blur-sm transition hover:border-[#D4AF37] hover:bg-[#FDF8F0]/15 sm:w-auto"
          >
            <Lock className="h-4 w-4 text-[#D4AF37]" />
            Panel de administración
          </Link>
        </div>

        <p className="mt-10 font-handwriting text-2xl text-[#D4AF37]/90">
          {FIXED_SIGNATURE}
        </p>
      </main>
    </div>
  );
}
