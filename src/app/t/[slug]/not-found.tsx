import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { ChristmasLights } from '@/components/card/ChristmasLights';
import { SnowfallCanvas } from '@/components/card/SnowfallCanvas';

export default function CardNotFoundPage() {
  return (
    <div className="bg-midnight-glow relative flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center">
      <SnowfallCanvas />
      <ChristmasLights />

      <div className="parchment-paper relative z-20 max-w-md rounded-2xl border-2 border-[#D4AF37] p-8 text-[#1E2421] shadow-2xl">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-[#B91C1C]" />
        <h1 className="font-serif text-2xl font-bold text-[#0B192C]">
          No encontramos esta tarjeta
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#1E2421]/80">
          Es posible que el enlace haya cambiado, que aún esté en borrador o que falte conectar la base de datos.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/t/demo"
            className="rounded-full bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-[#FDF8F0] transition hover:bg-[#991B1B]"
          >
            Ver tarjeta de ejemplo
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[#0B192C]/20 px-5 py-2.5 text-sm font-medium text-[#0B192C] transition hover:bg-[#0B192C]/5"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
