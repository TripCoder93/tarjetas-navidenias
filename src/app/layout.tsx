import type { Metadata } from 'next';
import { Caveat, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-handwriting',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tarjetas Navideñas con QR | Nochebuena Elegante',
  description:
    'Un detalle navideño especial con recuerdos, música y dedicatoria personalizada.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${playfair.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#0B192C] font-sans text-[#FDF8F0] antialiased selection:bg-[#D4AF37]/30 selection:text-[#FDF8F0]"
      >
        {children}
      </body>
    </html>
  );
}
