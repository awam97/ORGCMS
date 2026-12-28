import {listSponsors} from '@/lib/admin-data';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import SponsorCreateForm from '@/components/SponsorCreateForm';
export default async function SponsorsAdmin(){const rows=await listSponsors();return <section><div className="toolbar"><div><h1>الرعاة والشركاء</h1><p className="muted">إدارة شعارات وبيانات الرعاة</p></div></div><SponsorCreateForm/><table><thead><tr><th>الاسم</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.is_active?'نشط':'غير نشط'}</td><td><button>تعديل</button> · <AdminDeleteButton endpoint={`/api/sponsors/${r.id}`} /></td></tr>):<tr><td colSpan={3}>لا توجد بيانات للرعاة.</td></tr>}</tbody></table></section>}
