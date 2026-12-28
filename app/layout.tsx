import './globals.css';

export const metadata = { title: 'ORGCMS', description: 'Organization management CMS' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
