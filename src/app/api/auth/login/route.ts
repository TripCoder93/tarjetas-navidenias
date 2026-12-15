import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  isAdminPinConfigured,
  recordFailedLogin,
  verifyPin,
} from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  if (!isAdminPinConfigured()) {
    return NextResponse.json(
      {
        error:
          'Falta configurar ADMIN_PIN en tus variables de entorno (.env.local o Vercel).',
      },
      { status: 503 }
    );
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local-admin';

  const rateCheck = checkLoginRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: `Demasiados intentos fallidos. Intenta nuevamente en ${rateCheck.retryAfterSec} segundos.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { pin?: string };
    const pin = typeof body.pin === 'string' ? body.pin : '';

    if (!pin.trim()) {
      return NextResponse.json({ error: 'Ingresa tu PIN secreto.' }, { status: 400 });
    }

    if (!verifyPin(pin)) {
      recordFailedLogin(clientIp);
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }

    clearLoginFailures(clientIp);
    const token = await createSessionToken();

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }
}
