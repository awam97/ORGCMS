import { createHash } from 'node:crypto';
import { sqlNow } from '../request';
import { first, type Row } from './db';

export const resetTokenHash = (token: string) => createHash('sha256').update(token).digest('hex');

/** The unused, unexpired request a reset link belongs to. */
export function openReset(token: string): Promise<Row | null> {
  return first('SELECT * FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?', [resetTokenHash(token), sqlNow()]);
}
