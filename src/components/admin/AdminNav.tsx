'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Plus, QrCode, Sparkles } from 'lucide-react';

export function AdminNav() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#D4AF37]/30 bg-[#0B192C]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/60 bg-[#B91C1C] text-[#D4AF37]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="block font-serif text-base font-bold text-[#FDF8F0] sm:text-lg">
              Tarjetas Navideñas
            </span>
            <span className="block text-[11px] text-[#D4AF37]/85">
              Panel de administración
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/t/demo"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 px-3 py-2 text-xs font-medium text-[#FDF8F0]/85 transition hover:border-[#D4AF37] hover:text-[#FDF8F0]"
          >
            <QrCode className="h-3.5 w-3.5 text-[#D4AF37]" />
            Ver demo
          </Link>

          <Link
            href="/admin/nueva"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B91C1C] px-3.5 py-2 text-xs font-semibold text-[#FDF8F0] shadow transition hover:bg-[#991B1B]"
          >
            <Plus className="h-4 w-4 text-[#D4AF37]" />
            Nueva tarjeta
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Cerrar sesión"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#FDF8F0]/15 bg-[#FDF8F0]/5 px-3 py-2 text-xs font-medium text-[#FDF8F0]/80 transition hover:bg-[#FDF8F0]/10 hover:text-[#FDF8F0]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
