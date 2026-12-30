import { cookies } from 'next/headers';
import ar from '@/lang/ar.json';
import en from '@/lang/en.json';

export type Locale = 'ar' | 'en';
export type Translate = (key: string) => string;

export const LOCALE_COOKIE = 'orgcms_locale';
const messages: Record<Locale, Record<string, string>> = { ar, en };

/** Arabic is the default until the visitor picks a language, as in the original site. */
export const chosenLocale = (cookie: string | undefined): Locale => (cookie === 'en' ? 'en' : 'ar');

/** The visitor's language. Cached pages have no visitor: their language is part of their address. */
export async function getLocale(params?: Promise<{ locale?: string }>): Promise<Locale> {
  const fixed = (await params)?.locale;
  return chosenLocale(fixed ?? (await cookies()).get(LOCALE_COOKIE)?.value);
}

/** Texts missing in Arabic appear in English, as in the original. */
export function translator(locale: Locale): Translate {
  return (key) => messages[locale][key] ?? en[key as keyof typeof en] ?? `App.${key}`;
}
