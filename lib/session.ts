/**
 * Signed admin cookies. Uses Web Crypto so the same code runs in middleware and in route handlers.
 * SESSION_SECRET must hold at least 32 characters; without it nobody can sign in.
 */
export const SESSION_COOKIE = 'orgcms_session';
export const PENDING_COOKIE = 'orgcms_pending_auth';
export const SESSION_SECONDS = 60 * 60 * 8;
export const PENDING_SECONDS = 300;

type Purpose = 'session' | 'pending';

const encoder = new TextEncoder();

export function sessionsConfigured(): boolean {
  return (process.env.SESSION_SECRET ?? '').length >= 32;
}

function signingKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(process.env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

const toHex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');

export async function signToken(purpose: Purpose, email: string, seconds: number): Promise<string> {
  const body = `${purpose}.${Math.floor(Date.now() / 1000) + seconds}.${encodeURIComponent(email).replace(/\./g, '%2E')}`;
  return `${body}.${toHex(await crypto.subtle.sign('HMAC', await signingKey(), encoder.encode(body)))}`;
}

/** Returns the email the token was issued to, or null when it is forged, expired or meant for something else. */
export async function verifyToken(purpose: Purpose, token: string | undefined): Promise<string | null> {
  if (!token || !sessionsConfigured()) return null;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== purpose || !/^[0-9a-f]{64}$/.test(parts[3])) return null;
  const signature = Uint8Array.from(parts[3].match(/../g)!, (pair) => parseInt(pair, 16));
  if (!(await crypto.subtle.verify('HMAC', await signingKey(), signature, encoder.encode(parts.slice(0, 3).join('.'))))) return null;
  if (Number(parts[1]) <= Date.now() / 1000) return null;
  return decodeURIComponent(parts[2]);
}
