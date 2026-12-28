import {visitStats} from '@/lib/admin-data';
export default async function Visits(){const stats=await visitStats();return <section><h1>الزيارات</h1><div className="grid"><div className="card"><p className="muted">زيارات اليوم</p><h2>{stats.today}</h2></div><div className="card"><p className="muted">إجمالي الزوار</p><h2>{stats.total}</h2></div></div></section>}
