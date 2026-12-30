import type { Locale } from './i18n';

/**
 * Visitors get the public pages from a cache, one copy per language, stored under /cached/<language>/....
 * Signed-in administrators and visitors with a form message get the live pages in app/(public) instead.
 */
const ROOT = '/cached';
const PAGES = /^\/(?:(?:about|contact|join|news|projects|events)?|(?:news|projects|events)\/[^/]+)$/;

export const isCachedPage = (path: string) => PAGES.test(path);
export const cachedAddress = (locale: Locale, path: string) => `${ROOT}/${locale}${path === '/' ? '' : path}`;

/** The stored copies have no public address of their own. */
export const isInternalAddress = (path: string) => path === ROOT || path.startsWith(`${ROOT}/`);
