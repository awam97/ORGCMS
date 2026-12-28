import './globals.css';
import {cookies} from 'next/headers';

export const metadata = { title: 'ORGCMS', description: 'Organization management CMS' };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const english=(await cookies()).get('orgcms_locale')?.value==='en';
  return <html lang={english?'en':'ar'} dir={english?'ltr':'rtl'}><body>{children}</body></html>;
}
