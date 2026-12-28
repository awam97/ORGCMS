import { createHash, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';

/** Written in PHP's own bcrypt format, so the same accounts keep working in the original project. */
export async function hashPassword(password: string): Promise<string> {
  return (await bcrypt.hash(password, 12)).replace(/^\$2b\$/, '$2y$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith('pbkdf2_sha256$')) {
    const [, iterations, salt, hash, extra] = stored.split('$');
    if (extra !== undefined || !/^[1-9]\d{0,7}$/.test(iterations) || !salt || !/^(?:[0-9a-f]{2})+$/i.test(hash ?? '')) return false;
    const expected = Buffer.from(hash, 'hex');
    return timingSafeEqual(pbkdf2Sync(password, salt, Number(iterations), expected.length, 'sha256'), expected);
  }
  return bcrypt.compare(password, stored).catch(() => false);
}

/** Changes whenever the password does, which signs out every session opened with the old one. */
export function passwordMark(stored: string): string {
  return createHash('sha256').update(stored).digest('hex').slice(0, 16);
}
