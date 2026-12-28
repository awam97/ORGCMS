import Link from 'next/link';
const items=[['تمكين الشباب','قيد التنفيذ'],['مبادرة المجتمع','مكتمل'],['التطوع الرقمي','قيد التنفيذ']];
export default function Projects(){return <section className="section"><p className="eyebrow">أعمالنا</p><h1>المشاريع</h1><div className="grid">{items.map(([title,status],i)=><article className="card" key={title}><span className="badge">{status}</span><h2>{title}</h2><p className="muted">مشروع مجتمعي يهدف إلى بناء قدرات الشباب وتحقيق أثر مستدام.</p><Link href={`/projects/${i+1}`}>التفاصيل ←</Link></article>)}</div></section>}
