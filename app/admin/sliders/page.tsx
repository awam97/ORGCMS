import {listSliders} from '@/lib/sliders';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import SliderCreateForm from '@/components/SliderCreateForm';import Link from 'next/link';
export default async function SlidersAdmin(){const rows=await listSliders();return <section><div className="toolbar"><h1>السلايدر</h1></div><SliderCreateForm/><table><thead><tr><th>الصورة</th><th>العنوان</th><th>الرابط</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.image}</td><td>{r.title}</td><td>{r.link||'—'}</td><td><Link href={`/admin/sliders/${r.id}/edit`}>تعديل</Link> · <AdminDeleteButton endpoint={`/api/sliders/${r.id}`} /></td></tr>):<tr><td colSpan={4}>لا توجد شرائح.</td></tr>}</tbody></table></section>}
