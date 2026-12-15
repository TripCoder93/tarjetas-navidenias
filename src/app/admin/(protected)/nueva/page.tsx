import { CardForm } from '@/components/admin/CardForm';
import { isSupabaseConfigured } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export default function NewCardPage() {
  const supabaseReady = isSupabaseConfigured();
  return <CardForm mode="create" supabaseReady={supabaseReady} />;
}
