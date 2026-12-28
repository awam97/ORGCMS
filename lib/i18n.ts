import { cookies } from 'next/headers';
import ar from '@/lang/ar.json';
import en from '@/lang/en.json';

export type Locale = 'ar' | 'en';
export type Translate = (key: string) => string;

export const LOCALE_COOKIE = 'orgcms_locale';
const messages: Record<Locale, Record<string, string>> = { ar, en };

/** Arabic is the default until the visitor picks a language, as in the original site. */
export async function getLocale(): Promise<Locale> {
  return (await cookies()).get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'ar';
}

/** Texts missing in Arabic appear in English, as in the original. */
export function translator(locale: Locale): Translate {
  return (key) => messages[locale][key] ?? en[key as keyof typeof en] ?? `App.${key}`;
}
