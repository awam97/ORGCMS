import {listEvents} from '@/lib/content';
import RegisterForm from '@/components/RegisterForm';
export default async function Events(){const events=await listEvents();return <section className="section"><p className="eyebrow">شارك معنا</p><h1>الفعاليات</h1><div className="grid">{events.length?events.map(e=><article className="card" key={e.id}><h2>{e.title}</h2><p>{new Date(e.event_date).toLocaleString('ar-LY')}</p><p className="muted">{e.location}</p><RegisterForm type="events" id={String(e.id)}/></article>):<div className="card"><h2>لا توجد فعاليات حالياً</h2></div>}</div></section>}
