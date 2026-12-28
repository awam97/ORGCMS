export const PATH_HEADER = 'x-orgcms-path';

export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0].trim() || headers.get('x-real-ip') || '';
}

/** Rejects forms posted from another website. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return origin !== null && new URL(origin).host === host;
  } catch {
    return false;
  }
}

const attempts = new Map<string, { count: number; expires: number }>();

/** Counts attempts in this server instance only, so it slows abuse down but is not a hard limit. */
export function tooManyAttempts(bucket: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const count = attempts.get(bucket)?.count ?? 0;
  if (count >= limit) return true;
  attempts.set(bucket, { count: count + 1, expires: now + windowSeconds * 1000 });
  return false;
}

/** Current time as the database stores it (UTC). */
export function sqlNow(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

export function attemptsReached(bucket: string, limit: number): boolean {
  const entry = attempts.get(bucket);
  return entry !== undefined && entry.expires > Date.now() && entry.count >= limit;
}

export function clearAttempts(bucket: string): void {
  attempts.delete(bucket);
}
