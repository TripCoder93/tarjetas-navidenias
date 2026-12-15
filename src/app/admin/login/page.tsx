'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-midnight-glow flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/45 bg-[#0F223B]/90 p-7 text-[#FDF8F0] shadow-2xl backdrop-blur-md sm:p-9">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#B91C1C] text-[#FDF8F0] shadow-lg">
            <Lock className="h-5 w-5 text-[#D4AF37]" />
          </div>
          <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            <Sparkles className="h-3 w-3" />
            Acceso Privado
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-[#FDF8F0]">
            Panel Navideño
          </h1>
          <p className="mt-1.5 text-sm text-[#FDF8F0]/70">
            Ingresa tu PIN secreto para crear, editar o descargar tus tarjetitas QR.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-pin"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#D4AF37]"
            >
              PIN Secreto
            </label>
            <div className="relative">
              <input
                id="admin-pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                required
                className="w-full rounded-xl border border-[#D4AF37]/35 bg-[#0B192C] px-4 py-3 pr-11 text-center text-lg tracking-[0.35em] text-[#FDF8F0] placeholder:text-[#FDF8F0]/30 focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FDF8F0]/60 transition hover:text-[#D4AF37]"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#B91C1C]/60 bg-[#B91C1C]/20 px-3.5 py-2.5 text-xs text-[#FECACA]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-semibold text-[#FDF8F0] shadow-lg transition hover:bg-[#991B1B] disabled:opacity-60"
          >
            {loading ? 'Verificando...' : 'Entrar al Dashboard'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#D4AF37]/20 pt-4 text-xs text-[#FDF8F0]/65">
          <Link
            href="/"
            className="inline-flex items-center gap-1 transition hover:text-[#D4AF37]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al inicio
          </Link>
          <Link href="/t/demo" className="transition hover:text-[#D4AF37]">
            Ver tarjeta demo
          </Link>
        </div>
      </div>
    </div>
  );
}
