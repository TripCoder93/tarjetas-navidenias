import { Sparkles } from 'lucide-react';

export default function CardLoadingPage() {
  return (
    <div className="bg-midnight-glow flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#0F223B] text-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.25)]">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </span>
        <p className="font-serif text-lg text-[#FDF8F0]">
          Preparando tu tarjeta navideña...
        </p>
      </div>
    </div>
  );
}
