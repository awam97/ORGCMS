import {listCities} from '@/lib/admin-data';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import CityCreateForm from '@/components/CityCreateForm';
export default async function CitiesAdmin(){const rows=await listCities();return <section><div className="toolbar"><h1>المدن</h1></div><CityCreateForm/><table><thead><tr><th>المدينة</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.is_active?'نشطة':'غير نشطة'}</td><td><button>تعديل</button> · <AdminDeleteButton endpoint={`/api/cities/${r.id}`} /></td></tr>):<tr><td colSpan={3}>لا توجد مدن.</td></tr>}</tbody></table></section>}
