import {listMedia} from '@/lib/admin-data';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import MediaUploadForm from '@/components/MediaUploadForm';
export default async function MediaAdmin(){const rows=await listMedia();return <section><div className="toolbar"><div><h1>مكتبة الوسائط</h1><p className="muted">إدارة الصور والملفات المستخدمة في الموقع</p></div></div><MediaUploadForm/><table><thead><tr><th>الملف</th><th>النوع</th><th>الحجم</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.file_name}</td><td>{r.file_type}</td><td>{r.file_size?`${Math.round(r.file_size/1024)} KB`:'—'}</td><td><AdminDeleteButton endpoint={`/api/media/${r.id}`} /></td></tr>):<tr><td colSpan={4}>لم يتم رفع ملفات بعد.</td></tr>}</tbody></table></section>}
