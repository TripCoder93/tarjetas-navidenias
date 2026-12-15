import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSessionFromCookies } from '@/lib/auth/session';
import {
  deleteCard,
  getCardById,
  isSupabaseConfigured,
  updateCard,
} from '@/lib/supabase/admin';
import { validateCardPayload } from '@/lib/validation';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });
  }

  const { id } = await context.params;

  try {
    const card = await getCardById(id);
    if (!card) {
      return NextResponse.json({ error: 'Tarjeta no encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ card });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al consultar la tarjeta.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });
  }

  const { id } = await context.params;

  try {
    const raw = await request.json();
    const { data, error } = validateCardPayload(raw);
    if (!data || error) {
      return NextResponse.json({ error: error ?? 'Datos inválidos.' }, { status: 400 });
    }

    const card = await updateCard(id, data);
    return NextResponse.json({ card });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar la tarjeta.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });
  }

  const { id } = await context.params;

  try {
    await deleteCard(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al eliminar la tarjeta.' },
      { status: 500 }
    );
  }
}
