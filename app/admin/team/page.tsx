import {listTeam} from '@/lib/admin-data';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import TeamCreateForm from '@/components/TeamCreateForm';
export default async function TeamAdmin(){const rows=await listTeam();return <section><div className="toolbar"><div><h1>إدارة الفريق</h1><p className="muted">أعضاء الفريق والقيادة</p></div></div><TeamCreateForm/><table><thead><tr><th>الاسم</th><th>المنصب</th><th>إجراءات</th></tr></thead><tbody>{rows.length?rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.position}</td><td><button>تعديل</button> · <AdminDeleteButton endpoint={`/api/team/${r.id}`} /></td></tr>):<tr><td colSpan={3}>لا يوجد أعضاء.</td></tr>}</tbody></table></section>}
