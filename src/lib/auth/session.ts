export const SESSION_COOKIE_NAME = 'navidad_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 días

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
    const binary = atob(padded);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const charA = i < a.length ? a.charCodeAt(i) : 0;
    const charB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= charA ^ charB;
  }
  return diff === 0;
}

export function isAdminPinConfigured(): boolean {
  return Boolean(process.env.ADMIN_PIN && process.env.ADMIN_PIN.trim().length > 0);
}

function getSigningSecret(): string {
  const explicitSecret = process.env.SESSION_SECRET?.trim();
  if (explicitSecret) return explicitSecret;
  const pin = process.env.ADMIN_PIN?.trim() ?? '';
  return `navidad-fallback-secret:${pin}`;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export function verifyPin(inputPin: string): boolean {
  const configuredPin = process.env.ADMIN_PIN?.trim();
  if (!configuredPin) return false;
  return constantTimeEqual(inputPin.trim(), configuredPin);
}

export async function createSessionToken(): Promise<string> {
  const payload = {
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
    nonce: toBase64Url(globalThis.crypto.getRandomValues(new Uint8Array(12))),
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(getSigningSecret());
  const signature = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(encodedPayload)
  );
  const encodedSig = toBase64Url(new Uint8Array(signature));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifySessionToken(token?: string | null): Promise<boolean> {
  if (!token || !isAdminPinConfigured()) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encodedPayload, encodedSig] = parts;
  const sigBytes = fromBase64Url(encodedSig);
  if (!sigBytes) return false;

  try {
    const key = await importHmacKey(getSigningSecret());
    const validSig = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      encoder.encode(encodedPayload)
    );
    if (!validSig) return false;

    const payloadBytes = fromBase64Url(encodedPayload);
    if (!payloadBytes) return false;
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      role?: string;
      exp?: number;
    };

    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAdminSessionFromCookies(): Promise<boolean> {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

// Control básico de intentos fallidos en memoria
interface AttemptRecord {
  count: number;
  blockedUntil: number;
}

const loginAttempts = new Map<string, AttemptRecord>();
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 1000 * 60 * 5; // 5 minutos

export function checkLoginRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const record = loginAttempts.get(clientKey);
  if (!record) return { allowed: true, retryAfterSec: 0 };

  if (record.blockedUntil > Date.now()) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((record.blockedUntil - Date.now()) / 1000),
    };
  }

  if (record.blockedUntil > 0 && record.blockedUntil <= Date.now()) {
    loginAttempts.delete(clientKey);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(clientKey: string): void {
  const current = loginAttempts.get(clientKey) ?? { count: 0, blockedUntil: 0 };
  const nextCount = current.count + 1;
  loginAttempts.set(clientKey, {
    count: nextCount,
    blockedUntil: nextCount >= MAX_ATTEMPTS ? Date.now() + BLOCK_DURATION_MS : 0,
  });
}

export function clearLoginFailures(clientKey: string): void {
  loginAttempts.delete(clientKey);
}
