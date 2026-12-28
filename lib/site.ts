import { cache } from 'react';
import type { RowDataPacket } from 'mysql2';
import { getPool } from './db';

export type Site = {
  /** A setting by key, whatever its group. */
  value(key: string, fallback?: string): string;
  /** Every setting in a group, keyed by name. */
  group(name: string): Record<string, string>;
};

/** Settings are read once per request and shared by the layout and the page. */
export const getSite = cache(async (): Promise<Site> => {
  const pool = getPool();
  const rows = pool
    ? (await pool.query<RowDataPacket[]>('SELECT `key`, `value`, `group` FROM settings ORDER BY id'))[0]
    : [];
  const values = new Map<string, string>();
  const groups = new Map<string, Record<string, string>>();
  for (const row of rows) {
    const value = String(row.value ?? '');
    if (!values.has(row.key)) values.set(row.key, value);
    const group = groups.get(row.group) ?? {};
    group[row.key] = value;
    groups.set(row.group, group);
  }
  return {
    value: (key, fallback = '') => values.get(key) ?? fallback,
    group: (name) => groups.get(name) ?? {},
  };
});

export function socialLinks(site: Site) {
  const contact = site.group('contact');
  const link = (key: string) => contact[key] ?? site.value(key);
  return { facebook: link('facebook'), twitter: link('twitter'), instagram: link('instagram'), linkedin: link('linkedin') };
}
