import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChristmasCardExperience } from '@/components/card/ChristmasCardExperience';
import { DEMO_CARD, FIXED_SIGNATURE } from '@/lib/constants';
import { getPublishedCardBySlug, isSupabaseConfigured } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (slug === 'demo') {
    return {
      title: `Una tarjeta navideña para ${DEMO_CARD.recipient_name}`,
      description: `Toca para abrir tu regalo navideño. ${FIXED_SIGNATURE}.`,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      title: 'Tarjeta Navideña',
    };
  }

  const card = await getPublishedCardBySlug(slug);
  if (!card) {
    return {
      title: 'Tarjeta no encontrada',
    };
  }

  return {
    title: `Para ${card.recipient_name} | ${card.title}`,
    description: `Escaneaste tu regalo navideño. Toca para abrir tu carta especial. ${FIXED_SIGNATURE}.`,
    openGraph: {
      title: `Para ${card.recipient_name} | ${card.title}`,
      description: `Una tarjeta navideña especial ${FIXED_SIGNATURE}.`,
      type: 'website',
    },
  };
}

export default async function PublicCardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === 'demo') {
    return <ChristmasCardExperience card={DEMO_CARD} isDemo />;
  }

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const card = await getPublishedCardBySlug(slug);
  if (!card) {
    notFound();
  }

  return <ChristmasCardExperience card={card} />;
}
