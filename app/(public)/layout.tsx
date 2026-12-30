import type { ReactNode } from 'react';
import { getLocale } from '@/lib/i18n';

/** Each page supplies its own head and body through <Frontend>. */
export default async function PublicLayout({ children, params }: { children: ReactNode; params: Promise<{ locale?: string }> }) {
  const locale = await getLocale(params);
  return <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>{children}</html>;
}
