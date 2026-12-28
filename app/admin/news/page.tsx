import {listNews} from '@/lib/content';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import Link from 'next/link';
export default async function NewsAdmin(){const rows=await listNews();return <><div className="toolbar"><div><h1>إدارة الأخبار</h1><p className="muted">إضافة وتعديل وحذف المحتوى</p></div><Link className="button" href="/admin/news/new">إضافة خبر</Link></div><table><thead><tr><th>العنوان</th><th>تاريخ النشر</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.title}</td><td>{r.created_at||'—'}</td><td><Link href={`/admin/news/${r.id}/edit`}>تعديل</Link> · <AdminDeleteButton endpoint={`/api/news/${r.id}`} /></td></tr>):<tr><td colSpan={3}>لا توجد أخبار أو أن قاعدة البيانات غير مهيأة بعد.</td></tr>}</tbody></table></>}
