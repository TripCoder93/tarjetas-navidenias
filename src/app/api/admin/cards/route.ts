import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSessionFromCookies } from '@/lib/auth/session';
import { createCard, isSupabaseConfigured, listCards } from '@/lib/supabase/admin';
import { validateCardPayload } from '@/lib/validation';

export async function GET() {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase aún no está configurado.' },
      { status: 503 }
    );
  }

  try {
    const cards = await listCards();
    return NextResponse.json({ cards });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al obtener tarjetas.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Conecta Supabase antes de crear tarjetas.' },
      { status: 503 }
    );
  }

  try {
    const raw = await request.json();
    const { data, error } = validateCardPayload(raw);
    if (!data || error) {
      return NextResponse.json({ error: error ?? 'Datos inválidos.' }, { status: 400 });
    }

    const card = await createCard(data);
    return NextResponse.json({ card }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al crear la tarjeta.' },
      { status: 500 }
    );
  }
}
