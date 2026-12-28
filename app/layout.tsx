import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'ORGCMS', description: 'Organization management CMS' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body><aside><h2>ORGCMS</h2><nav><Link href="/admin">لوحة التحكم</Link><Link href="/admin/projects">المشاريع</Link><Link href="/admin/settings">الإعدادات</Link></nav></aside><main>{children}</main></body></html>;
}
