import '../globals.css';
import Link from 'next/link';

export const metadata = { title: 'ORGCMS' };

export default function AdminLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><div className="admin-shell"><aside><img src="/assets/images/logo-white.png" alt="ORGCMS" style={{width:'100%',height:'auto',marginBottom:35}}/><nav><Link href="/admin">لوحة التحكم</Link><Link href="/admin/projects">المشاريع</Link><Link href="/admin/news">الأخبار</Link><Link href="/admin/events">الفعاليات</Link><Link href="/admin/team">الفريق</Link><Link href="/admin/sponsors">الرعاة</Link><Link href="/admin/media">الوسائط</Link><Link href="/admin/messages">الرسائل</Link><Link href="/admin/newsletter">النشرة البريدية</Link><Link href="/admin/cities">المدن</Link><Link href="/admin/sliders">السلايدر</Link><Link href="/admin/visits">الزيارات</Link><Link href="/admin/settings">الإعدادات</Link><Link href="/admin/security">الأمان</Link><Link href="/api/auth/logout">تسجيل الخروج</Link></nav></aside><main>{children}</main></div></body></html>}
