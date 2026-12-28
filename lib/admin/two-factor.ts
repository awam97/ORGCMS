import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { hashPassword, verifyPassword } from './passwords';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export type TwoFactorSetup = { secret: string; backupCodes: string[] };

export function newSetup(): TwoFactorSetup {
  const secret = Array.from({ length: 20 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  const backupCodes = Array.from({ length: 8 }, () => randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g)!.join('-'));
  return { secret, backupCodes };
}

export function otpAuthUri(issuer: string, account: string, secret: string): string {
  return `otpauth://totp/${encodeURIComponent(`${issuer}:${account}`)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

function decodeBase32(secret: string): Buffer {
  const bits = [...secret.toUpperCase().replace(/[^A-Z2-7]/g, '')].map((letter) => ALPHABET.indexOf(letter).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
}

function codeAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = createHmac('sha1', decodeBase32(secret)).update(counter).digest();
  const offset = hash[hash.length - 1] & 0x0f;
  return String((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

/** Accepts the current code and the ones just before and after it, for clocks that are slightly off. */
export function verifyCode(secret: string, input: string): boolean {
  const code = input.replace(/\D+/g, '');
  if (!secret || code.length !== 6) return false;
  const step = Math.floor(Date.now() / 30_000);
  return [-1, 0, 1].some((offset) => timingSafeEqual(Buffer.from(codeAt(secret, step + offset)), Buffer.from(code)));
}

export async function hashBackupCodes(codes: string[]): Promise<string> {
  return JSON.stringify(await Promise.all(codes.map(hashPassword)));
}

/** Returns the codes left after using one, or null when the code is not on the list. */
export async function useBackupCode(stored: string | null, input: string): Promise<string | null> {
  const code = input.trim().toUpperCase();
  if (!/^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/.test(code)) return null;
  const hashes = JSON.parse(stored || '[]') as string[];
  for (const [index, hash] of hashes.entries()) {
    if (await verifyPassword(code, hash)) return JSON.stringify(hashes.filter((_, other) => other !== index));
  }
  return null;
}
