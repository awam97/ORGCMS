import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { PENDING_COOKIE, SESSION_COOKIE, SETUP_COOKIE, verifyToken, type Purpose } from '../session';
import { first, type Row } from './db';
import { passwordMark } from './passwords';
import type { TwoFactorSetup } from './two-factor';

export const tokenSubject = (admin: Row) => `${admin.id}:${passwordMark(String(admin.password))}`;

async function adminFrom(purpose: Purpose, cookie: string): Promise<Row | null> {
  const subject = await verifyToken(purpose, (await cookies()).get(cookie)?.value);
  if (!subject) return null;
  const admin = await first("SELECT * FROM users WHERE id = ? AND role = 'admin'", [Number(subject.split(':')[0])]);
  return admin && tokenSubject(admin) === subject ? admin : null;
}

/** The signed-in administrator, read from the database so removed accounts lose access at once. */
export const currentAdmin = cache(() => adminFrom('session', SESSION_COOKIE));
export const pendingAdmin = () => adminFrom('pending', PENDING_COOKIE);

export async function requireAdmin(): Promise<Row> {
  return (await currentAdmin()) ?? redirect('/admin/login');
}

export async function pendingSetup(admin: Row): Promise<TwoFactorSetup | null> {
  const value = await verifyToken('setup', (await cookies()).get(SETUP_COOKIE)?.value);
  if (!value) return null;
  const setup = JSON.parse(value) as TwoFactorSetup & { admin: number };
  return setup.admin === admin.id ? setup : null;
}

export const displayName = (admin: Row): string => String(admin.display_name ?? '').trim() || String(admin.username);
