import { notFound } from 'next/navigation';
import { CardForm } from '@/components/admin/CardForm';
import { getCardById, isSupabaseConfigured } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabaseReady = isSupabaseConfigured();
  if (!supabaseReady) {
    notFound();
  }

  const { id } = await params;
  const card = await getCardById(id);

  if (!card) {
    notFound();
  }

  return (
    <CardForm mode="edit" initialCard={card} supabaseReady={supabaseReady} />
  );
}
