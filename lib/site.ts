import { cache } from 'react';
import { getPool, query } from './db';
import type { Locale } from './i18n';

export type Site = {
  /** A setting by key, whatever its group. */
  value(key: string, fallback?: string): string;
  /** Every setting in a group, keyed by name. */
  group(name: string): Record<string, string>;
};

/** Settings are read once per request and shared by the layout and the page. */
export const getSite = cache(async (): Promise<Site> => {
  const pool = getPool();
  const rows = pool ? await query(pool, `SELECT "key", "value", "group" FROM settings WHERE "key" <> 'mail_password' ORDER BY id`) : [];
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

/** Shown until a site has its own logos in Settings, and when one of them cannot be loaded. */
export const DEFAULT_LOGO = 'assets/images/default-logo.svg';
export const DEFAULT_WHITE_LOGO = 'assets/images/default-logo-white.svg';
export const DEFAULT_PRIMARY_COLOR = '#0d6efd';
export const DEFAULT_SECONDARY_COLOR = '#333333';

/** The organization's name, as typed in Settings. English pages use the English name when there is one. */
export const siteName = (site: Site, locale: Locale = 'ar') =>
  (locale === 'en' && site.value('website_title_en').trim()) || site.value('website_title').trim() || 'Organization';

/** Puts the organization's name in a standard text that has a place for it. */
export const withName = (text: string, site: Site, locale: Locale = 'ar') => text.replaceAll('{name}', () => siteName(site, locale));

export const defaultCopyright = (site: Site, locale: Locale = 'ar') => `© ${new Date().getUTCFullYear()} ${siteName(site, locale)}. All rights reserved.`;

export const primaryColor = (site: Site) => site.value('primary_color', DEFAULT_PRIMARY_COLOR);

export function socialLinks(site: Site) {
  const contact = site.group('contact');
  const link = (key: string) => contact[key] ?? site.value(key);
  return { facebook: link('facebook'), twitter: link('twitter'), instagram: link('instagram'), linkedin: link('linkedin') };
}
