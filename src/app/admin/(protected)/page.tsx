import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { isSupabaseConfigured, listCards } from '@/lib/supabase/admin';
import type { ChristmasCard } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const supabaseReady = isSupabaseConfigured();

  if (!supabaseReady) {
    return <AdminDashboardClient initialCards={[]} supabaseReady={false} />;
  }

  let initialCards: ChristmasCard[] = [];
  let loadError: string | undefined;

  try {
    initialCards = await listCards();
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : 'No se pudo consultar la base de datos en Supabase.';
  }

  return (
    <AdminDashboardClient
      initialCards={initialCards}
      supabaseReady={true}
      loadError={loadError}
    />
  );
}
