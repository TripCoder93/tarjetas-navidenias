import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSessionFromCookies } from '@/lib/auth/session';
import { isSupabaseConfigured, uploadCardPhoto } from '@/lib/supabase/admin';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(request: NextRequest) {
  const isAuthed = await getAdminSessionFromCookies();
  if (!isAuthed) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Conecta Supabase antes de subir fotografías.' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No se recibió ningún archivo.' }, { status: 400 });
    }

    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: 'Formato no permitido. Usa JPG, PNG o WebP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'La imagen supera los 8 MB permitidos.' },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const uploaded = await uploadCardPhoto(buffer, file.type, extension);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al subir la fotografía.' },
      { status: 500 }
    );
  }
}
