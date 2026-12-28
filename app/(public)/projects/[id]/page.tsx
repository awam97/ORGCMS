import Link from 'next/link';
import RegisterForm from '@/components/RegisterForm';
export default async function ProjectDetail({params}:{params:Promise<{id:string}>}){const {id}=await params;return <section className="section narrow"><Link href="/projects">← المشاريع</Link><p className="eyebrow">مشروع #{id}</p><h1>تمكين الشباب</h1><p>يقدم هذا المشروع أنشطة تدريبية وفرصاً عملية للشباب للمساهمة في تنمية مجتمعاتهم.</p><div className="card"><h3>تاريخ البداية</h3><p className="muted">غير محدد</p><RegisterForm type="projects" id={id}/></div></section>}
